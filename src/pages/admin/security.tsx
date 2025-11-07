import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

const mockUser = {
    name: 'Jane Doe',
    role: 'Architect',
    mfaEnabled: true,
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Admin',
        href: '/admin',
    },
    {
        title: 'Security',
        href: '/admin/security',
    },
];

export default function Security() {
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [showMfaSetup, setShowMfaSetup] = useState(false);

    const handleEnableMfa = () => {
        // In a real app, this would generate a QR code from the backend
        setQrCode(
            'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEAAQMAAABmvDolAAAABlBMVEX///8AAABVwtN+AAABV0lEQVRo3u2ZQY6EIBRF3xCcuIRZgkvwErMEl9AlOHEJ3TUL7m8vaqq6O91JJ4T3JiQGeB+QoE9EEJ2dyevM5c1hdXswnFWGsELY4KrLbzDyAEJPslVXZCuXHQlAHW4A7EeyHck2ks1mswYgXYtS+ZFsI9lGsk12X2bADmDbxVm2XZz12wFmAFt7lK09yvbQHi0DNgBbcZKtOMmG4mQYMAHYipNsxUk2FCfDgAnAVpxkK05yAIrTMGABsPeX4vb+UtzeX0bHgB1gHAHGEWAcAcYRYATYo/ZWA2Atga0EthLYSmArgcMAr0h6yOkhp4ecHnKXAcdw0xhuYbiFYbQZMJZALIFYArEEYglEA8YMGDNgzIAxA8YMCAaMBTAWwFgAYwGMBRAMeIZbim4puqV4YS2FAXcZUI5uKbql6JaiW4oXthQG3GfAX/P/9Pz/AbUZi6FwJVX7AAAAAElFTkSuQmCC',
        );
        setShowMfaSetup(true);
    };

    const handleDisableMfa = () => {
        // In a real app, this would make an API call to disable MFA
        setQrCode(null);
        setShowMfaSetup(false);
    };

    const handleRequireMfaForAdmins = (required: boolean) => {
        console.log(`MFA requirement for admins set to: ${required}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Admin Security" />
            <div className="space-y-8 p-5 bg-background">
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Secure Authentication</CardTitle>
                    </CardHeader>
                    <CardContent>
                                        <div className="space-y-6">
                    <div className="border-b border-border pb-4">
                        <h3 className="mb-2 text-lg font-semibold text-foreground dark:text-[rgb(43,127,255)]">MFA Settings</h3>
                        <p className="mb-4 text-sm text-muted-foreground">
                            Configure Multi-Factor Authentication requirements for your organization
                        </p>

                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="font-medium text-foreground">Require MFA for Admin Access</h4>
                                <p className="text-sm text-muted-foreground">
                                    All admins must set up MFA to access the admin panel
                                </p>
                            </div>
                            <Switch
                                defaultChecked={true}
                                onCheckedChange={handleRequireMfaForAdmins}
                                aria-label="Require MFA for Admin Access"
                            />
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-2 text-lg font-semibold text-foreground dark:text-[rgb(43,127,255)]">Your MFA Status</h3>

                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="font-medium text-foreground">Multi-Factor Authentication</h4>
                                <p className="text-sm text-muted-foreground">
                                    {mockUser.mfaEnabled ? 'MFA is currently enabled for your account' : 'MFA is not set up for your account'}
                                </p>
                            </div>

                            {mockUser.mfaEnabled ? (
                                <Button variant="destructive" onClick={handleDisableMfa}>
                                    Disable MFA
                                </Button>
                            ) : (
                                <Button onClick={handleEnableMfa}>
                                    Enable MFA
                                </Button>
                            )}
                        </div>

                        {showMfaSetup && qrCode && (
                            <div className="mt-4 rounded-md border border-border p-4 bg-muted">
                                <h4 className="mb-2 font-medium text-foreground">Set Up MFA</h4>
                                <p className="mb-4 text-sm text-muted-foreground">
                                    Scan this QR code with your authenticator app, then enter the code below
                                </p>

                                <div className="mb-4 flex flex-col items-center">
                                    <img src={qrCode} alt="MFA QR Code" className="mb-4 h-48 w-48" />

                                    <div className="w-full max-w-xs">
                                        <Input
                                            placeholder="Enter 6-digit code"
                                            className="border-border bg-background text-foreground"
                                        />

                                        <Button className="mt-2 w-full">Verify</Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="border-t border-border pt-4">
                        <h3 className="mb-2 text-lg font-semibold text-foreground dark:text-[rgb(43,127,255)]">Password Policies</h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="font-medium text-foreground">Minimum Password Length</h4>
                                    <p className="text-sm text-muted-foreground">Set the minimum required password length</p>
                                </div>
                                <Input
                                    type="number"
                                    defaultValue={8}
                                    min={8}
                                    max={30}
                                    className="w-20 border-border bg-background text-foreground"
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="font-medium text-foreground">Require Special Characters</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Passwords must contain at least one special character
                                    </p>
                                </div>
                                <Switch defaultChecked={true} />
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="font-medium text-foreground">Password Expiry</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Force password reset after a certain number of days
                                    </p>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Input
                                        type="number"
                                        defaultValue={90}
                                        min={0}
                                        className="w-20 border-border bg-background text-foreground"
                                    />
                                    <span className="text-sm text-muted-foreground">days</span>
                                </div>
                            </div>

                            <Button className="mt-4">Save Security Settings</Button>
                        </div>
                    </div>
                </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
