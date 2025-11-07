import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Plus, X, Save, User, Building2, MapPin, Phone, Mail, Globe, FileText } from 'lucide-react';
import { Contact, EntityType } from '../types';

interface ClientFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (clientData: any) => void;
    client?: Contact | null;
    type: EntityType;
    loading?: boolean;
}

interface CustomField {
    id: string;
    label: string;
    value: string;
    type: 'text' | 'select' | 'number' | 'date';
    options?: string[];
}

const ClientForm: React.FC<ClientFormProps> = ({
    isOpen,
    onClose,
    onSubmit,
    client,
    type,
    loading = false
}) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        company: '',
        address: '',
        city: '',
        state: '',
        zip_code: '',
        country: '',
        website: '',
        notes: '',
        status: 'active',
        type: type,
        budget: '',
        property_type: '',
        renovation_phase: '',
        client_preferences: '',
        industry: '',
        source: '',
        potential: '',
        custom_fields: [] as CustomField[]
    });

    const [customFields, setCustomFields] = useState<CustomField[]>([]);

    useEffect(() => {
        if (client) {
            setFormData({
                name: client.name || '',
                email: client.email || '',
                phone: client.phone || '',
                company: client.company || '',
                address: client.address || '',
                city: client.city || '',
                state: client.state || '',
                zip_code: client.zip_code || '',
                country: client.country || '',
                website: client.website || '',
                notes: client.notes || '',
                status: client.status || 'active',
                type: client.type || type,
                budget: client.budget?.toString() || '',
                property_type: client.property_type || '',
                renovation_phase: client.renovation_phase || '',
                client_preferences: client.client_preferences || '',
                industry: client.industry || '',
                source: client.source || '',
                potential: client.potential || '',
                custom_fields: client.custom_fields || []
            });
            setCustomFields(client.custom_fields || []);
        } else {
            setFormData(prev => ({
                ...prev,
                type: type
            }));
            setCustomFields([]);
        }
    }, [client, type, isOpen]);

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleCustomFieldChange = (index: number, field: string, value: string) => {
        const updatedFields = [...customFields];
        updatedFields[index] = {
            ...updatedFields[index],
            [field]: value
        };
        setCustomFields(updatedFields);
        setFormData(prev => ({
            ...prev,
            custom_fields: updatedFields
        }));
    };

    const addCustomField = () => {
        const newField: CustomField = {
            id: Date.now().toString(),
            label: '',
            value: '',
            type: 'text',
            options: []
        };
        const updatedFields = [...customFields, newField];
        setCustomFields(updatedFields);
        setFormData(prev => ({
            ...prev,
            custom_fields: updatedFields
        }));
    };

    const removeCustomField = (index: number) => {
        const updatedFields = customFields.filter((_, i) => i !== index);
        setCustomFields(updatedFields);
        setFormData(prev => ({
            ...prev,
            custom_fields: updatedFields
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const getTypeSpecificFields = () => {
        switch (type) {
            case 'client':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="budget">Budget</Label>
                            <Input
                                id="budget"
                                type="number"
                                value={formData.budget}
                                onChange={(e) => handleInputChange('budget', e.target.value)}
                                placeholder="Enter budget"
                            />
                        </div>
                        <div>
                            <Label htmlFor="property_type">Property Type</Label>
                            <Select value={formData.property_type} onValueChange={(value) => handleInputChange('property_type', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select property type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="residential">Residential</SelectItem>
                                    <SelectItem value="commercial">Commercial</SelectItem>
                                    <SelectItem value="industrial">Industrial</SelectItem>
                                    <SelectItem value="mixed-use">Mixed Use</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="renovation_phase">Renovation Phase</Label>
                            <Select value={formData.renovation_phase} onValueChange={(value) => handleInputChange('renovation_phase', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select phase" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="planning">Planning</SelectItem>
                                    <SelectItem value="design">Design</SelectItem>
                                    <SelectItem value="construction">Construction</SelectItem>
                                    <SelectItem value="completion">Completion</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="client_preferences">Client Preferences</Label>
                            <Textarea
                                id="client_preferences"
                                value={formData.client_preferences}
                                onChange={(e) => handleInputChange('client_preferences', e.target.value)}
                                placeholder="Enter client preferences"
                                rows={3}
                            />
                        </div>
                    </div>
                );
            case 'lead':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="source">Lead Source</Label>
                            <Select value={formData.source} onValueChange={(value) => handleInputChange('source', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select source" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="website">Website</SelectItem>
                                    <SelectItem value="referral">Referral</SelectItem>
                                    <SelectItem value="social-media">Social Media</SelectItem>
                                    <SelectItem value="advertisement">Advertisement</SelectItem>
                                    <SelectItem value="cold-call">Cold Call</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="potential">Potential Value</Label>
                            <Select value={formData.potential} onValueChange={(value) => handleInputChange('potential', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select potential" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="low">Low</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                );
            case 'vendor':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="industry">Industry</Label>
                            <Select value={formData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select industry" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="construction">Construction</SelectItem>
                                    <SelectItem value="materials">Materials</SelectItem>
                                    <SelectItem value="equipment">Equipment</SelectItem>
                                    <SelectItem value="services">Services</SelectItem>
                                    <SelectItem value="technology">Technology</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                );
            case 'trade':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="industry">Trade Type</Label>
                            <Select value={formData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select trade type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="plumbing">Plumbing</SelectItem>
                                    <SelectItem value="electrical">Electrical</SelectItem>
                                    <SelectItem value="hvac">HVAC</SelectItem>
                                    <SelectItem value="carpentry">Carpentry</SelectItem>
                                    <SelectItem value="painting">Painting</SelectItem>
                                    <SelectItem value="flooring">Flooring</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        {client ? `Edit ${type.charAt(0).toUpperCase() + type.slice(1)}` : `Add New ${type.charAt(0).toUpperCase() + type.slice(1)}`}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit}>
                    <Tabs defaultValue="basic" className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="basic">Basic Info</TabsTrigger>
                            <TabsTrigger value="contact">Contact</TabsTrigger>
                            <TabsTrigger value="details">Details</TabsTrigger>
                            <TabsTrigger value="custom">Custom Fields</TabsTrigger>
                        </TabsList>

                        <TabsContent value="basic" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <User className="h-4 w-4" />
                                        Basic Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="name">Name *</Label>
                                            <Input
                                                id="name"
                                                value={formData.name}
                                                onChange={(e) => handleInputChange('name', e.target.value)}
                                                placeholder="Enter name"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="company">Company</Label>
                                            <Input
                                                id="company"
                                                value={formData.company}
                                                onChange={(e) => handleInputChange('company', e.target.value)}
                                                placeholder="Enter company name"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label htmlFor="status">Status</Label>
                                        <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="inactive">Inactive</SelectItem>
                                                <SelectItem value="prospect">Prospect</SelectItem>
                                                <SelectItem value="converted">Converted</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="contact" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Phone className="h-4 w-4" />
                                        Contact Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="email">Email</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => handleInputChange('email', e.target.value)}
                                                placeholder="Enter email"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="phone">Phone</Label>
                                            <Input
                                                id="phone"
                                                value={formData.phone}
                                                onChange={(e) => handleInputChange('phone', e.target.value)}
                                                placeholder="Enter phone number"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label htmlFor="website">Website</Label>
                                        <Input
                                            id="website"
                                            value={formData.website}
                                            onChange={(e) => handleInputChange('website', e.target.value)}
                                            placeholder="Enter website URL"
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="details" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4" />
                                        Address & Details
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <Label htmlFor="address">Address</Label>
                                        <Textarea
                                            id="address"
                                            value={formData.address}
                                            onChange={(e) => handleInputChange('address', e.target.value)}
                                            placeholder="Enter address"
                                            rows={2}
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <Label htmlFor="city">City</Label>
                                            <Input
                                                id="city"
                                                value={formData.city}
                                                onChange={(e) => handleInputChange('city', e.target.value)}
                                                placeholder="Enter city"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="state">State</Label>
                                            <Input
                                                id="state"
                                                value={formData.state}
                                                onChange={(e) => handleInputChange('state', e.target.value)}
                                                placeholder="Enter state"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="zip_code">ZIP Code</Label>
                                            <Input
                                                id="zip_code"
                                                value={formData.zip_code}
                                                onChange={(e) => handleInputChange('zip_code', e.target.value)}
                                                placeholder="Enter ZIP code"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label htmlFor="country">Country</Label>
                                        <Input
                                            id="country"
                                            value={formData.country}
                                            onChange={(e) => handleInputChange('country', e.target.value)}
                                            placeholder="Enter country"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="notes">Notes</Label>
                                        <Textarea
                                            id="notes"
                                            value={formData.notes}
                                            onChange={(e) => handleInputChange('notes', e.target.value)}
                                            placeholder="Enter additional notes"
                                            rows={3}
                                        />
                                    </div>
                                    {getTypeSpecificFields()}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="custom" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="h-4 w-4" />
                                        Custom Fields
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {customFields.map((field, index) => (
                                        <div key={field.id} className="flex items-end gap-2 p-4 border rounded-lg">
                                            <div className="flex-1">
                                                <Label>Field Label</Label>
                                                <Input
                                                    value={field.label}
                                                    onChange={(e) => handleCustomFieldChange(index, 'label', e.target.value)}
                                                    placeholder="Enter field label"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <Label>Field Type</Label>
                                                <Select value={field.type} onValueChange={(value) => handleCustomFieldChange(index, 'type', value)}>
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="text">Text</SelectItem>
                                                        <SelectItem value="number">Number</SelectItem>
                                                        <SelectItem value="date">Date</SelectItem>
                                                        <SelectItem value="select">Select</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="flex-1">
                                                <Label>Value</Label>
                                                <Input
                                                    value={field.value}
                                                    onChange={(e) => handleCustomFieldChange(index, 'value', e.target.value)}
                                                    placeholder="Enter value"
                                                />
                                            </div>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                onClick={() => removeCustomField(index)}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={addCustomField}
                                        className="w-full"
                                    >
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add Custom Field
                                    </Button>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    <DialogFooter className="mt-6">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            <Save className="h-4 w-4 mr-2" />
                            {loading ? 'Saving...' : (client ? 'Update' : 'Create')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default ClientForm;
