import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { addDays, format } from 'date-fns';
import { Activity, BarChart3, Calendar, Clock, Download, Filter, LineChart, Search, Users } from 'lucide-react';
import { useState } from 'react';
import { DateRange } from 'react-day-picker';

// Types
interface ActivityLog {
    id: number;
    userId: number;
    user: string;
    action: string;
    module: string;
    timestamp: string;
    details: string;
    ip?: string;
    device?: string;
}

interface ModuleUsage {
    id: number;
    module: string;
    usage: number;
    activeUsers: number;
    trend: 'up' | 'down' | 'stable';
    changePercentage: number;
}

interface RoleUsage {
    id: number;
    role: string;
    userCount: number;
    avgSessionTime: number;
    trend: 'up' | 'down' | 'stable';
}

// Mock data
const mockActivityLogs: ActivityLog[] = [
    {
        id: 1,
        userId: 1,
        user: 'John Smith',
        action: 'Login',
        module: 'Authentication',
        timestamp: '2025-10-15 08:30:22',
        details: 'Login successful with MFA',
        ip: '192.168.1.100',
        device: 'Chrome / Windows',
    },
    {
        id: 2,
        userId: 1,
        user: 'John Smith',
        action: 'Create Project',
        module: 'Projects',
        timestamp: '2025-10-15 09:15:33',
        details: 'Created new project "Skyline Tower"',
        ip: '192.168.1.100',
        device: 'Chrome / Windows',
    },
    {
        id: 3,
        userId: 2,
        user: 'Emma Wilson',
        action: 'Password Reset',
        module: 'Authentication',
        timestamp: '2025-09-22 14:10:05',
        details: 'Requested password reset',
        ip: '192.168.1.200',
        device: 'Safari / macOS',
    },
    {
        id: 4,
        userId: 3,
        user: 'Michael Brown',
        action: 'Edit Document',
        module: 'Documents',
        timestamp: '2025-10-14 11:22:45',
        details: 'Updated floor plans for Project ID #5',
        ip: '192.168.1.150',
        device: 'Firefox / Ubuntu',
    },
];

const mockModuleUsage: ModuleUsage[] = [
    {
        id: 1,
        module: 'Projects',
        usage: 78,
        activeUsers: 3,
        trend: 'up',
        changePercentage: 5.2,
    },
    {
        id: 2,
        module: 'Documents',
        usage: 92,
        activeUsers: 3,
        trend: 'up',
        changePercentage: 12.7,
    },
    {
        id: 3,
        module: 'Collaboration',
        usage: 45,
        activeUsers: 2,
        trend: 'down',
        changePercentage: 3.1,
    },
    {
        id: 4,
        module: 'Reports',
        usage: 23,
        activeUsers: 1,
        trend: 'stable',
        changePercentage: 0.5,
    },
    {
        id: 5,
        module: 'Administration',
        usage: 18,
        activeUsers: 1,
        trend: 'up',
        changePercentage: 2.8,
    },
];

const mockRoleUsage: RoleUsage[] = [
    {
        id: 1,
        role: 'Architect',
        userCount: 1,
        avgSessionTime: 65,
        trend: 'up',
    },
    {
        id: 2,
        role: 'Manager',
        userCount: 1,
        avgSessionTime: 42,
        trend: 'down',
    },
    {
        id: 3,
        role: 'Designer',
        userCount: 1,
        avgSessionTime: 78,
        trend: 'up',
    },
    {
        id: 4,
        role: 'Admin',
        userCount: 1,
        avgSessionTime: 120,
        trend: 'stable',
    },
];

export default function ActivityReports() {
    const [activeTab, setActiveTab] = useState('activity');
    const [searchQuery, setSearchQuery] = useState('');
    const [moduleFilter, setModuleFilter] = useState('all');
    const [date, setDate] = useState<DateRange | undefined>(undefined);

    // Check if any filters are active
    const isFilterActive =
        searchQuery !== '' ||
        moduleFilter !== 'all' ||
        (date?.from && date.from.getTime() !== addDays(new Date(), -30).setHours(0, 0, 0, 0)) ||
        (date?.to && date.to.getTime() !== new Date().setHours(23, 59, 59, 999));

    // Available modules for filtering
    const availableModules = ['all', ...new Set(mockActivityLogs.map((log) => log.module))];

    // Filter activity logs based on search query, module, and date range
    const filteredActivityLogs = mockActivityLogs.filter((log) => {
        // Filter by search query
        const matchesSearch = searchQuery
            ? log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
              log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
              log.module.toLowerCase().includes(searchQuery.toLowerCase()) ||
              log.details.toLowerCase().includes(searchQuery.toLowerCase())
            : true;

        // Filter by module
        const matchesModule = moduleFilter === 'all' ? true : log.module === moduleFilter;

        // Filter by date range
        const logDate = new Date(log.timestamp);
        const matchesDate = date?.from && date?.to ? logDate >= date.from && logDate <= date.to : true;

        return matchesSearch && matchesModule && matchesDate;
    });

    // Filter module usage based on date range
    // In a real application, this would involve more complex logic
    // For now, we'll just simulate filtering by reducing usage percentages
    // based on the selected filters
    const filteredModuleUsage = mockModuleUsage.map((module) => {
        if (moduleFilter !== 'all' && module.module !== moduleFilter) {
            // Reduce the usage percentage for non-selected modules
            return { ...module, usage: Math.floor(module.usage * 0.3) };
        }
        return module;
    });

    // Filter role usage data
    // In a real application, this would involve more complex logic
    // For now, we'll just simulate filtering
    const filteredRoleUsage = mockRoleUsage
        .filter((role) => {
            // For demo purposes, we'll show all roles when filtering by module
            // In a real app, you would have data that connects roles to modules
            return moduleFilter === 'all' || role.role.includes(moduleFilter);
        })
        .map((role) => {
            // Simulate different avg session times based on date range filter
            if (date?.from && date?.to) {
                const daysDiff = Math.floor((date.to.getTime() - date.from.getTime()) / (1000 * 60 * 60 * 24));
                // Adjust session time based on date range
                if (daysDiff < 7) {
                    return { ...role, avgSessionTime: Math.ceil(role.avgSessionTime * 1.2) }; // More recent = longer sessions
                } else if (daysDiff > 30) {
                    return { ...role, avgSessionTime: Math.floor(role.avgSessionTime * 0.9) }; // Older data = shorter sessions
                }
            }
            return role;
        });

    // UI helper functions
    const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
        switch (trend) {
            case 'up':
                return <span className="text-green-500">↑</span>;
            case 'down':
                return <span className="text-red-500">↓</span>;
            case 'stable':
                return <span className="text-gray-500">→</span>;
        }
    };

    const formatTimestamp = (timestamp: string) => {
        try {
            const date = new Date(timestamp);
            return new Intl.DateTimeFormat('en-US', {
                dateStyle: 'medium',
                timeStyle: 'short',
            }).format(date);
        } catch {
            return timestamp;
        }
    };

    const handleExportLogs = () => {
        // In a real app, this would trigger a CSV download
        console.log('Exporting logs to CSV...');
        alert('Activity logs have been exported to CSV');
    };

    return (
        <div className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="mb-4 grid w-full grid-cols-2 bg-muted border-border">
                    <TabsTrigger value="activity" className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground">
                        <Activity className="mr-2 h-4 w-4" />
                        User Activity Logs
                    </TabsTrigger>
                    <TabsTrigger value="usage" className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground">
                        <LineChart className="mr-2 h-4 w-4" />
                        Usage Statistics
                    </TabsTrigger>
                </TabsList>

                {/* Activity Logs Tab */}
                <TabsContent value="activity">
                    <Card className="shadow-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between text-foreground dark:text-[rgb(43,127,255)]">
                                <span>Activity Logs</span>
                                <Button variant="outline" onClick={handleExportLogs}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Export
                                </Button>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {/* Filters */}
                            <div className="mb-6 grid gap-4 md:grid-cols-4">
                                <div className="relative">
                                    <Search className={`absolute top-2.5 left-2 h-4 w-4 ${searchQuery ? 'text-blue-500' : 'text-gray-400'}`} />
                                    <Input
                                        placeholder="Search logs..."
                                        className={`pl-8 ${searchQuery ? 'border-blue-500 ring-1 ring-blue-500' : ''}`}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>

                                <Select value={moduleFilter} onValueChange={setModuleFilter}>
                                    <SelectTrigger className={isFilterActive && moduleFilter !== 'all' ? 'border-blue-500 ring-1 ring-blue-500' : ''}>
                                        <Filter className={`mr-2 h-4 w-4 ${isFilterActive && moduleFilter !== 'all' ? 'text-blue-500' : ''}`} />
                                        <SelectValue placeholder="Filter by module" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availableModules.map((module) => (
                                            <SelectItem key={module} value={module}>
                                                {module === 'all' ? 'All Modules' : module}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <DatePickerWithRange
                                    date={date}
                                    setDate={setDate}
                                    className={isFilterActive ? 'border-blue-500 ring-1 ring-blue-500' : ''}
                                />

                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setModuleFilter('all');
                                        setDate(undefined);
                                    }}
                                    disabled={!isFilterActive}
                                >
                                    Reset Filters {isFilterActive && <span className="ml-2 h-2 w-2 rounded-full bg-blue-500"></span>}
                                </Button>
                            </div>

                            {/* Filter Summary */}
                            {isFilterActive && (
                                <div className="mb-4 text-sm text-gray-500">
                                    Showing {filteredActivityLogs.length} of {mockActivityLogs.length} records
                                    {moduleFilter !== 'all' && (
                                        <span>
                                            {' '}
                                            in <strong>{moduleFilter}</strong>
                                        </span>
                                    )}
                                    {searchQuery && (
                                        <span>
                                            {' '}
                                            matching <strong>"{searchQuery}"</strong>
                                        </span>
                                    )}
                                    {date?.from && date?.to && (
                                        <span>
                                            {' '}
                                            from <strong>{format(date.from, 'MMM dd, yyyy')}</strong> to{' '}
                                            <strong>{format(date.to, 'MMM dd, yyyy')}</strong>
                                        </span>
                                    )}
                                </div>
                            )}

                            {/* Activity Log Table */}
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>User</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Module</TableHead>
                                        <TableHead>Timestamp</TableHead>
                                        <TableHead>Details</TableHead>
                                        <TableHead>Source</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredActivityLogs.map((log) => (
                                        <TableRow key={log.id}>
                                            <TableCell className="font-medium">{log.user}</TableCell>
                                            <TableCell>{log.action}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{log.module}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center">
                                                    <Clock className="mr-1 h-3 w-3 text-gray-400" />
                                                    {formatTimestamp(log.timestamp)}
                                                </div>
                                            </TableCell>
                                            <TableCell className="max-w-xs truncate">{log.details}</TableCell>
                                            <TableCell>
                                                <div className="text-xs text-gray-500">
                                                    <div>{log.ip}</div>
                                                    <div>{log.device}</div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Usage Statistics Tab */}
                <TabsContent value="usage">
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Filters for Usage Statistics */}
                        <Card className="mb-4 md:col-span-2 shadow-sm">
                            <CardContent className="pt-6">
                                <div className="grid gap-4 md:grid-cols-3">
                                    <Select value={moduleFilter} onValueChange={setModuleFilter}>
                                        <SelectTrigger
                                            className={isFilterActive && moduleFilter !== 'all' ? 'border-blue-500 ring-1 ring-blue-500' : ''}
                                        >
                                            <Filter className={`mr-2 h-4 w-4 ${isFilterActive && moduleFilter !== 'all' ? 'text-blue-500' : ''}`} />
                                            <SelectValue placeholder="Filter by module" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {availableModules.map((module) => (
                                                <SelectItem key={module} value={module}>
                                                    {module === 'all' ? 'All Modules' : module}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <DatePickerWithRange
                                        date={date}
                                        setDate={setDate}
                                        className={isFilterActive ? 'border-blue-500 ring-1 ring-blue-500' : ''}
                                    />

                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setModuleFilter('all');
                                            setDate({
                                                from: addDays(new Date(), -30),
                                                to: new Date(),
                                            });
                                        }}
                                        disabled={!isFilterActive}
                                    >
                                        Reset Filters {isFilterActive && <span className="ml-2 h-2 w-2 rounded-full bg-blue-500"></span>}
                                    </Button>
                                </div>

                                {/* Filter Summary */}
                                {isFilterActive && (
                                    <div className="mt-2 text-sm text-gray-500">
                                        {moduleFilter !== 'all' && (
                                            <span>
                                                Filtered to <strong>{moduleFilter}</strong> module
                                            </span>
                                        )}
                                        {date?.from && date?.to && (
                                            <span>
                                                {moduleFilter !== 'all' ? ' for ' : 'Filtered for '}
                                                <strong>{format(date.from, 'MMM dd, yyyy')}</strong> to{' '}
                                                <strong>{format(date.to, 'MMM dd, yyyy')}</strong>
                                            </span>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Module Usage Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <BarChart3 className="mr-2 h-5 w-5" />
                                    Module Usage
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-6">
                                    {filteredModuleUsage.map((module) => (
                                        <div key={module.id} className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center">
                                                    <span className="font-medium">{module.module}</span>
                                                    <span className="ml-2 text-sm text-gray-500">({module.activeUsers} active users)</span>
                                                </div>
                                                <div className="flex items-center text-sm">
                                                    <span className="font-medium">{module.usage}%</span>
                                                    <span className="ml-1">
                                                        {getTrendIcon(module.trend)} {module.changePercentage}%
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center">
                                                <Progress value={module.usage} className="h-2 flex-1" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Usage by Role Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <Users className="mr-2 h-5 w-5" />
                                    Usage by Role
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Role</TableHead>
                                            <TableHead>Users</TableHead>
                                            <TableHead>Avg. Session (min)</TableHead>
                                            <TableHead>Trend</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredRoleUsage.map((role) => (
                                            <TableRow key={role.id}>
                                                <TableCell className="font-medium">{role.role}</TableCell>
                                                <TableCell>{role.userCount}</TableCell>
                                                <TableCell>{role.avgSessionTime}</TableCell>
                                                <TableCell>{getTrendIcon(role.trend)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>

                        {/* Activity by Time Card */}
                        <Card className="md:col-span-2">
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <Calendar className="mr-2 h-5 w-5" />
                                    Activity Distribution
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-3">
                                    <div className="space-y-2">
                                        <h3 className="text-sm font-medium">By Day of Week</h3>
                                        <div className="rounded-md border p-4">
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span>Monday</span>
                                                    <span>15%</span>
                                                </div>
                                                <Progress value={15} className="h-2" />

                                                <div className="flex items-center justify-between">
                                                    <span>Tuesday</span>
                                                    <span>22%</span>
                                                </div>
                                                <Progress value={22} className="h-2" />

                                                <div className="flex items-center justify-between">
                                                    <span>Wednesday</span>
                                                    <span>30%</span>
                                                </div>
                                                <Progress value={30} className="h-2" />

                                                <div className="flex items-center justify-between">
                                                    <span>Thursday</span>
                                                    <span>18%</span>
                                                </div>
                                                <Progress value={18} className="h-2" />

                                                <div className="flex items-center justify-between">
                                                    <span>Friday</span>
                                                    <span>12%</span>
                                                </div>
                                                <Progress value={12} className="h-2" />

                                                <div className="flex items-center justify-between">
                                                    <span>Weekend</span>
                                                    <span>3%</span>
                                                </div>
                                                <Progress value={3} className="h-2" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <h3 className="text-sm font-medium">By Time of Day</h3>
                                        <div className="rounded-md border p-4">
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span>Morning (6-12)</span>
                                                    <span>35%</span>
                                                </div>
                                                <Progress value={35} className="h-2" />

                                                <div className="flex items-center justify-between">
                                                    <span>Afternoon (12-17)</span>
                                                    <span>45%</span>
                                                </div>
                                                <Progress value={45} className="h-2" />

                                                <div className="flex items-center justify-between">
                                                    <span>Evening (17-22)</span>
                                                    <span>15%</span>
                                                </div>
                                                <Progress value={15} className="h-2" />

                                                <div className="flex items-center justify-between">
                                                    <span>Night (22-6)</span>
                                                    <span>5%</span>
                                                </div>
                                                <Progress value={5} className="h-2" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <h3 className="text-sm font-medium">By Module</h3>
                                        <div className="rounded-md border p-4">
                                            <div className="space-y-2">
                                                {filteredModuleUsage.map((module) => (
                                                    <div key={module.id} className="flex items-center justify-between">
                                                        <span>{module.module}</span>
                                                        <Badge variant="outline">{module.usage}%</Badge>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
