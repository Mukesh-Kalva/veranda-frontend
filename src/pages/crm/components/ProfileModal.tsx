import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Briefcase, Building2, Calendar, Mail, MapPin, Phone, Shield, Star, User } from 'lucide-react';
import React, { useState } from 'react';
import { Profile } from '../types';

interface ProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ProfileModal = ({ isOpen, onClose }: ProfileModalProps) => {
    const [profile, setProfile] = useState<Profile>({
        personal: {
            fullName: 'John Doe',
            email: 'john.doe@example.com',
            phone: '+1 (555) 123-4567',
            position: 'Construction Manager',
            company: 'Veranda Pro Solutions',
            address: '123 Main Street, Anytown, CA 12345',
        },
        professional: {
            experience: '15+ years',
            specialization: 'Residential Construction',
            certifications: 'PMP, LEED AP',
            availability: 'Full-time',
        },
    });

    const [isEditing, setIsEditing] = useState(false);

    const handleSave = () => {
        // In a real app, this would save to backend
        console.log('Profile saved:', profile);
        setIsEditing(false);
    };

    const updateProfileField = (category: 'personal' | 'professional', field: string, value: string) => {
        setProfile((prev) => ({
            ...prev,
            [category]: {
                ...prev[category],
                [field]: value,
            },
        }));
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-h-[80vh] max-w-3xl overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        {isEditing ? 'Edit Profile' : 'User Profile'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing ? 'Update your personal and professional information' : 'View your profile information and settings'}
                    </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="personal" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="personal" className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            Personal Info
                        </TabsTrigger>
                        <TabsTrigger value="professional" className="flex items-center gap-2">
                            <Briefcase className="h-4 w-4" />
                            Professional Info
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="personal" className="space-y-4">
                        <div className="space-y-4">
                            {isEditing ? (
                                <>
                                    <div className="space-y-2">
                                        <Label>Full Name</Label>
                                        <Input
                                            value={profile.personal.fullName}
                                            onChange={(e) => updateProfileField('personal', 'fullName', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Email Address</Label>
                                        <Input
                                            value={profile.personal.email}
                                            onChange={(e) => updateProfileField('personal', 'email', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Phone Number</Label>
                                        <Input
                                            value={profile.personal.phone}
                                            onChange={(e) => updateProfileField('personal', 'phone', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Position</Label>
                                        <Input
                                            value={profile.personal.position}
                                            onChange={(e) => updateProfileField('personal', 'position', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Company</Label>
                                        <Input
                                            value={profile.personal.company}
                                            onChange={(e) => updateProfileField('personal', 'company', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Address</Label>
                                        <Input
                                            value={profile.personal.address}
                                            onChange={(e) => updateProfileField('personal', 'address', e.target.value)}
                                        />
                                    </div>
                                </>
                            ) : (
                                <div className="space-y-4">
                                    <div className="mb-6 flex items-center justify-center">
                                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white">
                                            {profile.personal.fullName
                                                .split(' ')
                                                .map((name) => name[0])
                                                .join('')}
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-start">
                                            <User className="mt-0.5 mr-3 h-5 w-5 text-gray-500" />
                                            <div>
                                                <p className="font-medium text-gray-900">{profile.personal.fullName}</p>
                                                <p className="text-sm text-gray-500">{profile.personal.position}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start">
                                            <Mail className="mt-0.5 mr-3 h-5 w-5 text-gray-500" />
                                            <div>
                                                <p className="font-medium text-gray-900">Email</p>
                                                <p className="text-sm text-gray-500">{profile.personal.email}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start">
                                            <Phone className="mt-0.5 mr-3 h-5 w-5 text-gray-500" />
                                            <div>
                                                <p className="font-medium text-gray-900">Phone</p>
                                                <p className="text-sm text-gray-500">{profile.personal.phone}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start">
                                            <Building2 className="mt-0.5 mr-3 h-5 w-5 text-gray-500" />
                                            <div>
                                                <p className="font-medium text-gray-900">Company</p>
                                                <p className="text-sm text-gray-500">{profile.personal.company}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start">
                                            <MapPin className="mt-0.5 mr-3 h-5 w-5 text-gray-500" />
                                            <div>
                                                <p className="font-medium text-gray-900">Address</p>
                                                <p className="text-sm text-gray-500">{profile.personal.address}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="professional" className="space-y-4">
                        <div className="space-y-4">
                            {isEditing ? (
                                <>
                                    <div className="space-y-2">
                                        <Label>Experience</Label>
                                        <Input
                                            value={profile.professional.experience}
                                            onChange={(e) => updateProfileField('professional', 'experience', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Specialization</Label>
                                        <Input
                                            value={profile.professional.specialization}
                                            onChange={(e) => updateProfileField('professional', 'specialization', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Certifications</Label>
                                        <Input
                                            value={profile.professional.certifications}
                                            onChange={(e) => updateProfileField('professional', 'certifications', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Availability</Label>
                                        <Select
                                            value={profile.professional.availability}
                                            onValueChange={(value) => updateProfileField('professional', 'availability', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Full-time">Full-time</SelectItem>
                                                <SelectItem value="Part-time">Part-time</SelectItem>
                                                <SelectItem value="Contract">Contract</SelectItem>
                                                <SelectItem value="Not available">Not available</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </>
                            ) : (
                                <div className="space-y-3">
                                    <div className="flex items-start">
                                        <Calendar className="mt-0.5 mr-3 h-5 w-5 text-gray-500" />
                                        <div>
                                            <p className="font-medium text-gray-900">Experience</p>
                                            <p className="text-sm text-gray-500">{profile.professional.experience}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start">
                                        <Star className="mt-0.5 mr-3 h-5 w-5 text-gray-500" />
                                        <div>
                                            <p className="font-medium text-gray-900">Specialization</p>
                                            <p className="text-sm text-gray-500">{profile.professional.specialization}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start">
                                        <Shield className="mt-0.5 mr-3 h-5 w-5 text-gray-500" />
                                        <div>
                                            <p className="font-medium text-gray-900">Certifications</p>
                                            <p className="text-sm text-gray-500">{profile.professional.certifications}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start">
                                        <Briefcase className="mt-0.5 mr-3 h-5 w-5 text-gray-500" />
                                        <div>
                                            <p className="font-medium text-gray-900">Availability</p>
                                            <p className="text-sm text-gray-500">{profile.professional.availability}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>

                <DialogFooter>
                    {isEditing ? (
                        <>
                            <Button variant="outline" onClick={() => setIsEditing(false)}>
                                Cancel
                            </Button>
                            <Button onClick={handleSave}>Save Changes</Button>
                        </>
                    ) : (
                        <>
                            <Button variant="outline" onClick={onClose}>
                                Close
                            </Button>
                            <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ProfileModal; 