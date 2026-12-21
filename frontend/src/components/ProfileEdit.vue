<script setup lang="ts">
import * as Yup from 'yup';
import { Form } from 'vee-validate';
import { computed, ref } from 'vue';

import type { User } from '@/shared/interfaces';
import { useUser } from '@/shared/stores';
import FormInput from '@/components/forms/FormInput.vue';

const userStore = useUser();
const { currentUser } = userStore;
const loading = ref(false);
const successMsg = ref('');
const errorMsg = ref('');

const schema = Yup.object().shape({
  name: Yup.string()
    .required('Vous devez renseigner ce champ')
    .max(200, 'Maximum 200 caractères'),
  address: Yup.string().max(200, 'Maximum 200 caractères'),
  zip: Yup.string().matches(/^(\d{4})?$/, 'Le NPA doit contenir exactement 4 chiffres'),
  location: Yup.string().max(200, 'Maximum 200 caractères')
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const onSubmit = async (formData: Record<string, any>) => {
  successMsg.value = '';
  errorMsg.value = '';
  try {
    loading.value = true;
    await userStore.updateCurrentUser(formData as User);
    successMsg.value = 'Votre profil a été modifié';
  } catch (e) {
    console.log(e);
    errorMsg.value = 'Erreur lors de la modification du profil';
  } finally {
    loading.value = false;
  }
};

const onDelete = async () => {
  try {
    await userStore.deleteUser();
  } catch (e) {
    console.log(e);
  }
};

const name = computed(() => currentUser?.name);
const address = computed(() => currentUser?.address);
const zip = computed(() => currentUser?.zip);
const location = computed(() => currentUser?.location);
</script>

<template>
  <div
    class="w-full bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700"
  >
    <div class="p-6 space-y-4 md:space-y-6 sm:p-8">
      <h1
        class="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white"
      >
        Mon Profil
      </h1>
      <p class="text-left mt-2 text-lg text-gray-400">{{ currentUser?.email }}</p>
      <p v-if="successMsg" role="status">
        <span class="flex items-center text-sm font-medium text-gray-900 dark:text-white me-3">
          <span class="inline w-3 h-3 me-3 bg-green-500 rounded-full"></span>
          {{ successMsg }}</span
        >
      </p>
      <p v-if="errorMsg" role="alert">
        <span class="flex items-center text-sm font-medium text-gray-900 dark:text-white me-3">
          <span class="inline w-3 h-3 me-3 bg-red-500 rounded-full"></span>
          {{ errorMsg }}</span
        >
      </p>
      <Form
        @submit="onSubmit"
        :validation-schema="schema"
        class="space-y-4 md:space-y-6 grid grid-col gap-x-4 sm:grid-cols-4"
      >
        <div class="col-span-4">
          <FormInput name="name" :value="name" type="text" label="Votre nom" />
        </div>
        <div class="col-span-4">
          <FormInput name="address" :value="address" type="text" label="Adresse" />
        </div>
        <div class="col-span col-start-1">
          <FormInput name="zip" :value="zip" type="text" label="NPA" />
        </div>
        <div class="col-span-3">
          <FormInput name="location" :value="location" type="text" label="Lieu" />
        </div>
        <div class="col-span-4">
          <button
            type="submit"
            :disabled="loading"
            class="w-full text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
          >
            Modifier
          </button>
          <div class="or"><span>ou</span></div>
          <p class="text-center text-sm text-gray-500">
            <a
              @click="onDelete"
              href="#"
              class="font-semibold leading-6 text-rose-500 hover:text-rose-400"
              >Supprimer votre compte</a
            >
          </p>
        </div>
      </Form>
    </div>
  </div>
</template>

<style scoped></style>
