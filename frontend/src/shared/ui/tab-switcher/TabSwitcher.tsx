// 'use client';

// import { LucideIcon } from 'lucide-react';
// import { Button } from '@/shared/ui/button/Button';
// import { cn } from '@/lib/utils/cn';

// export interface Tab {
//     id: string;
//     label: string;
//     icon?: LucideIcon;
//     count?: number;
//     badge?: string;
// }

// interface TabSwitcherProps {
//     tabs: Tab[];
//     activeTab: string;
//     onTabChange: (tabId: string) => void;
//     className?: string;
//     variant?: 'default' | 'pills' | 'underline';
//     size?: 'sm' | 'md' | 'lg';
// }

// export function TabSwitcher({
//     tabs,
//     activeTab,
//     onTabChange,
//     className,
//     variant = 'pills',
//     size = 'md'
// }: TabSwitcherProps) {
//     const sizeClasses = {
//         sm: 'p-1 text-sm',
//         md: 'p-1 text-sm',
//         lg: 'p-2 text-base'
//     };

//     const buttonSizes = {
//         sm: 'sm',
//         md: 'sm',
//         lg: 'default'
//     } as const;

//     if (variant === 'pills') {
//         return (
//             <div className={cn(
//                 'bg-white rounded-lg border border-gray-200 inline-flex',
//                 sizeClasses[size],
//                 className
//             )}>
//                 {tabs.map((tab) => (
//                     <Button
//                         key={tab.id}
//                         variant={activeTab === tab.id ? 'default' : 'ghost'}
//                         size={buttonSizes[size]}
//                         leftIcon={tab.icon}
//                         onClick={() => onTabChange(tab.id)}
//                         className={cn(
//                             'px-4 relative',
//                             activeTab === tab.id ? 'shadow-sm' : ''
//                         )}
//                     >
//                         {tab.label}
//                         {tab.count !== undefined && (
//                             <span className={cn(
//                                 "ml-2 py-0.5 px-2 rounded-full text-xs font-medium",
//                                 activeTab === tab.id
//                                     ? "bg-white/20 text-white"
//                                     : "bg-gray-100 text-gray-700"
//                             )}>
//                                 {tab.count}
//                             </span>
//                         )}
//                         {tab.badge && (
//                             <span className={cn(
//                                 "ml-2 py-0.5 px-2 rounded-full text-xs font-medium",
//                                 activeTab === tab.id
//                                     ? "bg-white/20 text-white"
//                                     : "bg-blue-100 text-blue-700"
//                             )}>
//                                 {tab.badge}
//                             </span>
//                         )}
//                     </Button>
//                 ))}
//             </div>
//         );
//     }

//     if (variant === 'underline') {
//         return (
//             <div className={cn('border-b border-gray-200', className)}>
//                 <nav className={cn('flex space-x-8', sizeClasses[size])}>
//                     {tabs.map((tab) => (
//                         <button
//                             key={tab.id}
//                             onClick={() => onTabChange(tab.id)}
//                             className={cn(
//                                 'whitespace-nowrap py-2 px-1 border-b-2 font-medium transition-colors flex items-center gap-2',
//                                 activeTab === tab.id
//                                     ? 'border-blue-500 text-blue-600'
//                                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                             )}
//                         >
//                             {tab.icon && <tab.icon className="w-4 h-4" />}
//                             {tab.label}
//                             {tab.count !== undefined && (
//                                 <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2 rounded-full text-xs">
//                                     {tab.count}
//                                 </span>
//                             )}
//                             {tab.badge && (
//                                 <span className="ml-2 bg-blue-100 text-blue-700 py-0.5 px-2 rounded-full text-xs">
//                                     {tab.badge}
//                                 </span>
//                             )}
//                         </button>
//                     ))}
//                 </nav>
//             </div>
//         );
//     }

//     // Default variant (simple buttons)
//     return (
//         <div className={cn('flex flex-wrap gap-2', className)}>
//             {tabs.map((tab) => (
//                 <Button
//                     key={tab.id}
//                     variant={activeTab === tab.id ? 'default' : 'outline'}
//                     size={buttonSizes[size]}
//                     leftIcon={tab.icon}
//                     onClick={() => onTabChange(tab.id)}
//                 >
//                     {tab.label}
//                     {tab.count !== undefined && (
//                         <span className="ml-2 bg-white/20 text-white py-0.5 px-2 rounded-full text-xs">
//                             {tab.count}
//                         </span>
//                     )}
//                     {tab.badge && (
//                         <span className="ml-2 bg-blue-100 text-blue-700 py-0.5 px-2 rounded-full text-xs">
//                             {tab.badge}
//                         </span>
//                     )}
//                 </Button>
//             ))}
//         </div>
//     );
// }