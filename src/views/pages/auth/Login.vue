<script setup>
import apiClient from '@/axios';
import FloatingConfigurator from '@/components/FloatingConfigurator.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import * as yup from 'yup';

const store = useStore();
const router = useRouter();

const form = ref({
    email: '',
    password: '',
    remember: false
});

const processing = ref(false);
const errorMessage = ref('');
const formErrors = ref({});

// Yup validation schema
const schema = yup.object({
    email: yup.string().email('Invalid email').required('Email is required'),
    password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required')
});

const validateForm = async () => {
    try {
        await schema.validate(form.value, { abortEarly: false });
        formErrors.value = {}; // Clear previous errors
        return true;
    } catch (err) {
        const errors = {};
        err.inner.forEach((error) => {
            errors[error.path] = error.message;
        });
        formErrors.value = errors;
        return false;
    }
};

const login = async () => {
    processing.value = true;
    errorMessage.value = '';

    const isValid = await validateForm();
    if (!isValid) {
        processing.value = false;
        return; // Exit if form validation fails
    }

    try {
        const response = await apiClient.post('/login', {
            email: form.value.email,
            password: form.value.password
        });

        store.dispatch('login', {
            token: response.data.data.token,
            user: response.data.data.user
        });

        router.push({ name: 'dashboard' });
    } catch (error) {
        if (error.response && error.response.data.message) {
            errorMessage.value = error.response.data.message;
        } else {
            errorMessage.value = 'An unexpected error occurred. Please try again.';
        }
    } finally {
        processing.value = false;
    }
};
</script>

<template>
    <div>
        <FloatingConfigurator />
        <div class="bg-surface-50 dark:bg-surface-950 flex items-center justify-center min-h-screen min-w-[100vw] overflow-hidden">
            <div class="flex flex-col items-center justify-center">
                <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
                    <form @submit.prevent="login" class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20" style="border-radius: 53px">
                        <div class="text-center mb-8">
                            <img src="@/assets/images/logo-diantara-crop.png" alt="Logo" class="-mt-10 w-20 shrink-0 mx-auto" />
                            <div class="text-surface-900 dark:text-surface-0 text-3xl font-medium mb-4">DiAntara Accounting</div>
                            <span class="text-muted-color font-medium">Sign in to continue</span>
                        </div>
                        <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                            <strong class="font-bold">Error!</strong>
                            <span class="block">{{ errorMessage }}</span>
                        </div>
                        <div>
                            <label for="email1" class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">Email</label>
                            <InputText id="email1" type="text" placeholder="Email address" class="w-full md:w-[30rem] mb-1" v-model="form.email" />
                            <p v-if="formErrors.email" class="text-red-500 text-sm mb-4">{{ formErrors.email }}</p>

                            <label for="password1" class="block text-surface-900 dark:text-surface-0 font-medium text-xl mb-2">Password</label>
                            <Password id="password1" v-model="form.password" placeholder="Password" :toggleMask="true" class="mb-1" fluid :feedback="false"></Password>
                            <p v-if="formErrors.password" class="text-red-500 text-sm mb-4">{{ formErrors.password }}</p>

                            <div class="flex items-center justify-between mt-2 mb-8 gap-8">
                                <div class="flex items-center">
                                    <Checkbox v-model="form.remember" id="rememberme1" binary class="mr-2"></Checkbox>
                                    <label for="rememberme1">Remember me</label>
                                </div>
                                <span class="font-medium no-underline ml-2 text-right cursor-pointer text-primary">Forgot password?</span>
                            </div>
                            <Button type="submit" :label="processing ? 'Please Wait...' : 'Sign In'" class="w-full" :disabled="processing" />
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.pi-eye {
    transform: scale(1.6);
    margin-right: 1rem;
}

.pi-eye-slash {
    transform: scale(1.6);
    margin-right: 1rem;
}
</style>
