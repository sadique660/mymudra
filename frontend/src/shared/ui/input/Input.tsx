'use client';

import { InputHTMLAttributes, forwardRef } from 'react';
import { LucideIcon } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

const inputVariants = cva(
    'flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
    {
        variants: {
            variant: {
                default: '',
                error: 'border-red-500 focus-visible:ring-red-500',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    }
);

export interface InputProps
    extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {
    leftIcon?: LucideIcon;
    rightIcon?: LucideIcon;
    onLeftIconClick?: () => void;
    onRightIconClick?: () => void;
    error?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, variant, leftIcon: LeftIcon, rightIcon: RightIcon, onLeftIconClick, onRightIconClick, error, ...props }, ref) => {
        return (
            <div className="relative">
                {LeftIcon && (
                    <div
                        className={
                            onLeftIconClick
                                ? "absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                                : "absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        }
                        onClick={onLeftIconClick}
                    >
                        <LeftIcon className="h-4 w-4" />
                    </div>
                )}
                <input
                    className={cn(
                        inputVariants({ 
                            variant: error ? 'error' : variant,
                            className 
                        }),
                        LeftIcon && "pl-10",
                        RightIcon && "pr-10"
                    )}
                    ref={ref}
                    {...props}
                />
                {RightIcon && (
                    <div
                        className={
                            onRightIconClick
                                ? "absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                                : "absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        }
                        onClick={onRightIconClick}
                    >
                        <RightIcon className="h-4 w-4" />
                    </div>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

export { Input, inputVariants };
