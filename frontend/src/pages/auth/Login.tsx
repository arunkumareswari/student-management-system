import React, { useState } from 'react';
import logo from '../../assets/logo.png';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Lock, LogIn } from 'lucide-react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useAuthStore } from '@/store/authStore';

// Validation schema
const loginSchema = z.object({
    username: z.string().min(3, 'Username must be at least 3 characters'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema)
    });

    const onSubmit = async (data: LoginFormData) => {
        setIsLoading(true);
        try {
            await login(data);
            navigate('/dashboard');
        } catch (error) {
            console.error('Login error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 px-4">
            <div className="max-w-md w-full">
                {/* Logo & Title */}
                <div className="text-center mb-8">
                    <div className="bg-white w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg p-2">
                        <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        {import.meta.env.VITE_APP_NAME}
                    </h1>
                    <p className="text-primary-100">
                        {import.meta.env.VITE_UNIVERSITY_NAME}
                    </p>
                </div>

                {/* Login Card */}
                <div className="bg-white rounded-2xl shadow-2xl p-8">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-800">Admin Login</h2>
                        <p className="text-gray-600 mt-1">Enter your credentials to access the system</p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        {/* Username */}
                        <Input
                            {...register('username')}
                            type="text"
                            label="Username"
                            placeholder="Enter your username"
                            error={errors.username?.message}
                            icon={<User className="w-5 h-5 text-gray-400" />}
                            autoComplete="username"
                        />

                        {/* Password */}
                        <Input
                            {...register('password')}
                            type="password"
                            label="Password"
                            placeholder="Enter your password"
                            error={errors.password?.message}
                            icon={<Lock className="w-5 h-5 text-gray-400" />}
                            autoComplete="current-password"
                        />

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            variant="primary"
                            isLoading={isLoading}
                            className="w-full mt-6"
                            icon={!isLoading && <LogIn className="w-5 h-5" />}
                        >
                            Sign In
                        </Button>
                    </form>
                </div>

                {/* Footer */}
                <div className="text-center mt-6 text-primary-100 text-sm">
                    <p>Computer Science Department</p>
                    <p className="mt-1">© 2024 {import.meta.env.VITE_UNIVERSITY_NAME}</p>
                </div>
            </div>
        </div>
    );
};
