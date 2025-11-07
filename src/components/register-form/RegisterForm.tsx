import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import useFetch from '../../hooks/useFetch/useFetch.tsx';

const registerSchema = z
    .object({
        first_name: z.string().min(2, "Ім'я має містити щонайменше 2 символи"),
        last_name: z.string().min(2, 'Прізвище має містити щонайменше 2 символи'),
        email: z.string().email('Некоректний формат email'),
        password: z.string().min(6, 'Пароль має містити щонайменше 6 символів'),
        confirm_password: z.string(),
    })
    .refine((data) => data.password === data.confirm_password, {
        message: 'Паролі не співпадають',
        path: ['confirm_password'],
    });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterForm() {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;

    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);

    const { isLoading, request } = useFetch<RegisterFormData>();

    const {register, handleSubmit, reset, formState: { errors }, } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
    });

    const onSubmit: SubmitHandler<RegisterFormData> = async (data) => {
        setSuccessMessage(null);
        setApiError(null);

        try {
            const { confirm_password, ...postData } = data;

            await request(`${supabaseUrl}/rest/v1/USERS`, {
                method: 'POST',
                body: postData,
                headers: {
                    apikey: supabaseKey,
                    Authorization: `Bearer ${supabaseKey}`,
                },
            });

            setSuccessMessage('Користувача успішно створено');
            reset();
        } catch (e) {
            const errorMessage = (e as Error).message;

            if (errorMessage.includes('USERS_email_key')) {
                setApiError('Цей email вже зареєстровано.');
            } else {
                setApiError(errorMessage);
            }
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-50 to-blue-100 px-4">
            <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md transition-all duration-300">
                <h1 className="text-2xl font-semibold text-center text-gray-800 mb-6">
                    Створити акаунт
                </h1>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Ім’я
                        </label>
                        <input
                            {...register('first_name')}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none transition-all"
                        />
                        {errors.first_name && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.first_name.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Прізвище
                        </label>
                        <input
                            {...register('last_name')}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none transition-all"
                        />
                        {errors.last_name && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.last_name.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                        </label>
                        <input
                            {...register('email')}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none transition-all"
                        />
                        {errors.email && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Пароль
                        </label>
                        <input
                            type="password"
                            {...register('password')}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none transition-all"
                        />
                        {errors.password && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Підтвердження пароля
                        </label>
                        <input
                            type="password"
                            {...register('confirm_password')}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none transition-all"
                        />
                        {errors.confirm_password && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.confirm_password.message}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-60 transition-all duration-200"
                    >
                        {isLoading ? 'Реєстрація...' : 'Зареєструватися'}
                    </button>
                </form>

                {apiError && (
                    <p className="text-red-500 text-center mt-3 font-medium">
                        {apiError}
                    </p>
                )}
                {successMessage && (
                    <p className="text-green-600 text-center mt-3 font-medium">
                        {successMessage}
                    </p>
                )}
            </div>
        </div>
    );
}
