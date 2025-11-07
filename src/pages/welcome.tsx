import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, BarChart3, Building2, Calendar, CheckCircle, Code2, Database, FileText, Globe2, LayoutDashboard, Users } from 'lucide-react';

const features = [
    {
        title: '3D Model Management',
        description: 'Import, organize, and manage your 3D assets with powerful collaboration tools.',
        icon: Building2,
    },
    {
        title: 'Project Planning',
        description: 'Plan and track project milestones, tasks, and deadlines efficiently.',
        icon: Calendar,
    },
    {
        title: 'Team Collaboration',
        description: 'Work seamlessly with team members, clients, and stakeholders.',
        icon: Users,
    },
    {
        title: 'Resource Management',
        description: 'Track and optimize resource allocation across projects.',
        icon: Database,
    },
    {
        title: 'Analytics & Reports',
        description: 'Get insights into project performance and team productivity.',
        icon: BarChart3,
    },
    {
        title: 'API Integration',
        description: 'Connect with your favorite tools through our robust API.',
        icon: Code2,
    },
];

const testimonials = [
    {
        quote: "BuildrMate has transformed how we manage our architectural projects. It's intuitive and powerful.",
        author: 'Sarah Chen',
        role: 'Lead Architect, Modern Designs Inc.',
        avatar: '/avatars/sarah-chen.jpg',
    },
    {
        quote: 'The 3D model management and collaboration features are game-changing for our team.',
        author: 'Michael Rodriguez',
        role: 'Project Manager, BuildTech Solutions',
        avatar: '/avatars/michael-rodriguez.jpg',
    },
    {
        quote: 'Excellent tool for tracking project progress and managing resources effectively.',
        author: 'Emma Thompson',
        role: 'Director, Thompson Architects',
        avatar: '/avatars/emma-thompson.jpg',
    },
];

const pricingPlans = [
    {
        name: 'Starter',
        price: '$49',
        period: '/month',
        description: 'Perfect for small teams and startups',
        features: ['Up to 5 team members', '10 active projects', 'Basic reporting', 'Email support'],
        cta: 'Start Free Trial',
        popular: false,
    },
    {
        name: 'Professional',
        price: '$99',
        period: '/month',
        description: 'Best for growing businesses',
        features: ['Up to 20 team members', 'Unlimited projects', 'Advanced analytics', 'Priority support', 'Custom integrations'],
        cta: 'Start Free Trial',
        popular: true,
    },
    {
        name: 'Enterprise',
        price: 'Custom',
        period: '',
        description: 'For large organizations',
        features: ['Unlimited team members', 'Unlimited projects', 'Custom features', '24/7 support', 'Dedicated account manager'],
        cta: 'Contact Sales',
        popular: false,
    },
];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="BuildrMate - Project Management for Architects">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=montserrat:400,500,600,700" rel="stylesheet" />
            </Head>
            <div className="flex min-h-screen flex-col bg-white text-gray-900">
                {/* Header Navigation */}
                <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                        <div className="flex items-center space-x-2">
                            <LayoutDashboard className="h-8 w-8 text-blue-600" />
                            <span className="text-2xl font-bold">
                                Buildr<span className="text-blue-600">Mate</span>
                            </span>
                        </div>

                        <nav className="hidden items-center space-x-8 md:flex">
                            <a href="#features" className="text-sm font-medium text-gray-700 hover:text-blue-600">
                                Features
                            </a>
                            <a href="#testimonials" className="text-sm font-medium text-gray-700 hover:text-blue-600">
                                Testimonials
                            </a>
                            <a href="#pricing" className="text-sm font-medium text-gray-700 hover:text-blue-600">
                                Pricing
                            </a>
                            <a href="#contact" className="text-sm font-medium text-gray-700 hover:text-blue-600">
                                Contact
                            </a>
                        </nav>

                        <div className="flex items-center space-x-4">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                                    >
                                        Start Free Trial
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Hero Section */}
                <section className="relative overflow-hidden bg-gray-50 py-20">
                    <div className="mx-auto max-w-7xl px-6">
                        <div className="grid gap-12 md:grid-cols-2 md:items-center">
                            <div className="flex flex-col space-y-8">
                                <div className="space-y-4">
                                    <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                                        Project Management for Modern Architects
                                    </h1>
                                    <p className="text-lg text-gray-600">
                                        Streamline your architectural workflow, manage projects efficiently, and collaborate seamlessly with your
                                        team.
                                    </p>
                                </div>
                                <div className="flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
                                    <Link
                                        href={route('register')}
                                        className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-base font-medium text-white transition hover:bg-blue-700"
                                    >
                                        Start Free Trial
                                        <ArrowRight className="ml-2 h-5 w-5" />
                                    </Link>
                                    <a
                                        href="#demo"
                                        className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-6 py-3 text-base font-medium text-gray-700 transition hover:bg-gray-50"
                                    >
                                        Watch Demo
                                        <Globe2 className="ml-2 h-5 w-5" />
                                    </a>
                                </div>
                            </div>
                            <div className="relative mx-auto aspect-video w-full max-w-lg overflow-hidden rounded-lg bg-gray-200 shadow-xl">
                                <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                                    <span className="text-sm">Product Demo Video</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section id="features" className="py-20">
                    <div className="mx-auto max-w-7xl px-6">
                        <div className="mb-12 text-center">
                            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Powerful Features</h2>
                            <p className="mt-4 text-lg text-gray-600">Everything you need to manage your architectural projects efficiently</p>
                        </div>

                        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {features.map((feature, index) => {
                                const Icon = feature.icon;
                                return (
                                    <div key={index} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">
                                        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                                            <Icon className="h-6 w-6" />
                                        </div>
                                        <h3 className="mb-2 text-xl font-bold">{feature.title}</h3>
                                        <p className="text-gray-600">{feature.description}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Testimonials Section */}
                <section id="testimonials" className="bg-gray-50 py-20">
                    <div className="mx-auto max-w-7xl px-6">
                        <div className="mb-12 text-center">
                            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">What Our Clients Say</h2>
                            <p className="mt-4 text-lg text-gray-600">Trusted by leading architecture firms worldwide</p>
                        </div>

                        <div className="grid gap-8 md:grid-cols-3">
                            {testimonials.map((testimonial, index) => (
                                <div key={index} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                                    <p className="mb-4 text-gray-600">"{testimonial.quote}"</p>
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 overflow-hidden rounded-full bg-gray-200">
                                            <img src={testimonial.avatar} alt={testimonial.author} className="h-full w-full object-cover" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold">{testimonial.author}</h4>
                                            <p className="text-sm text-gray-600">{testimonial.role}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Pricing Section */}
                <section id="pricing" className="py-20">
                    <div className="mx-auto max-w-7xl px-6">
                        <div className="mb-12 text-center">
                            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Simple, Transparent Pricing</h2>
                            <p className="mt-4 text-lg text-gray-600">Choose the plan that's right for your team</p>
                        </div>

                        <div className="grid gap-8 md:grid-cols-3">
                            {pricingPlans.map((plan, index) => (
                                <div
                                    key={index}
                                    className={`relative rounded-lg border ${
                                        plan.popular ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-white'
                                    } p-6 shadow-sm`}
                                >
                                    {plan.popular && (
                                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-4 py-1 text-sm font-medium text-white">
                                            Most Popular
                                        </div>
                                    )}
                                    <div className="mb-8">
                                        <h3 className="text-xl font-bold">{plan.name}</h3>
                                        <div className="mt-4 flex items-baseline">
                                            <span className="text-4xl font-bold">{plan.price}</span>
                                            <span className="ml-1 text-gray-600">{plan.period}</span>
                                        </div>
                                        <p className="mt-2 text-gray-600">{plan.description}</p>
                                    </div>
                                    <ul className="mb-8 space-y-4">
                                        {plan.features.map((feature, featureIndex) => (
                                            <li key={featureIndex} className="flex items-center gap-2">
                                                <CheckCircle className="h-5 w-5 text-green-500" />
                                                <span>{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <Link
                                        href={route('register')}
                                        className={`block w-full rounded-lg ${
                                            plan.popular
                                                ? 'bg-blue-600 text-white hover:bg-blue-700'
                                                : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                                        } px-4 py-2 text-center text-sm font-medium transition`}
                                    >
                                        {plan.cta}
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="bg-blue-600 py-20 text-white">
                    <div className="mx-auto max-w-5xl px-6 text-center">
                        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Ready to transform your workflow?</h2>
                        <p className="mx-auto mt-4 max-w-2xl text-lg text-blue-100">
                            Join thousands of architects who trust BuildrMate for their project management needs.
                        </p>
                        <div className="mt-8 flex flex-col items-center justify-center space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
                            <Link
                                href={route('register')}
                                className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-base font-medium text-blue-600 transition hover:bg-blue-50"
                            >
                                Start Your Free Trial
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Link>
                            <a
                                href="#contact"
                                className="border-opacity-50 hover:bg-opacity-10 inline-flex items-center justify-center rounded-lg border border-white bg-transparent px-6 py-3 text-base font-medium text-white transition hover:bg-white"
                            >
                                Contact Sales
                                <FileText className="ml-2 h-5 w-5" />
                            </a>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="border-t border-gray-200 bg-white py-12">
                    <div className="mx-auto max-w-7xl px-6">
                        <div className="grid gap-8 md:grid-cols-4">
                            <div>
                                <div className="flex items-center space-x-2">
                                    <LayoutDashboard className="h-6 w-6 text-blue-600" />
                                    <span className="text-lg font-bold">
                                        Buildr<span className="text-blue-600">Mate</span>
                                    </span>
                                </div>
                                <p className="mt-4 text-sm text-gray-600">
                                    The complete solution for architectural project management and team collaboration.
                                </p>
                            </div>

                            <div>
                                <h3 className="mb-4 text-sm font-semibold text-gray-500 uppercase">Product</h3>
                                <ul className="space-y-2 text-sm">
                                    <li>
                                        <a href="#features" className="text-gray-600 hover:text-blue-600">
                                            Features
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#pricing" className="text-gray-600 hover:text-blue-600">
                                            Pricing
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" className="text-gray-600 hover:text-blue-600">
                                            Integrations
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" className="text-gray-600 hover:text-blue-600">
                                            Updates
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            <div>
                                <h3 className="mb-4 text-sm font-semibold text-gray-500 uppercase">Company</h3>
                                <ul className="space-y-2 text-sm">
                                    <li>
                                        <a href="#" className="text-gray-600 hover:text-blue-600">
                                            About
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" className="text-gray-600 hover:text-blue-600">
                                            Careers
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" className="text-gray-600 hover:text-blue-600">
                                            Contact
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" className="text-gray-600 hover:text-blue-600">
                                            Blog
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            <div>
                                <h3 className="mb-4 text-sm font-semibold text-gray-500 uppercase">Support</h3>
                                <ul className="space-y-2 text-sm">
                                    <li>
                                        <a href="#" className="text-gray-600 hover:text-blue-600">
                                            Help Center
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" className="text-gray-600 hover:text-blue-600">
                                            Documentation
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" className="text-gray-600 hover:text-blue-600">
                                            Community
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" className="text-gray-600 hover:text-blue-600">
                                            Status
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="mt-12 border-t border-gray-200 pt-8">
                            <div className="flex flex-col items-center justify-between space-y-4 md:flex-row md:space-y-0">
                                <p className="text-sm text-gray-600">© {new Date().getFullYear()} BuildrMate. All rights reserved.</p>
                                <div className="flex space-x-6">
                                    <a href="#" className="text-gray-400 hover:text-gray-500">
                                        <span className="sr-only">Twitter</span>
                                        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                                        </svg>
                                    </a>
                                    <a href="#" className="text-gray-400 hover:text-gray-500">
                                        <span className="sr-only">GitHub</span>
                                        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                                        </svg>
                                    </a>
                                    <a href="#" className="text-gray-400 hover:text-gray-500">
                                        <span className="sr-only">LinkedIn</span>
                                        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                                        </svg>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
