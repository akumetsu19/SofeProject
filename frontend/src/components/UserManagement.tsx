import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { 
  Users, 
  Search, 
  Mail, 
  Phone, 
  Calendar,
  Shield,
  Ban,
  CheckCircle,
  UserX,
  UsersRound
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  status: 'active' | 'blocked';
  totalOrders: number;
  joinedDate: Date;
}

export function UserManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'blocked'>('all');
  const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/users`);
        if (!res.ok) throw new Error('Failed to fetch users');
        const data = await res.json();
        const mapped: User[] = (Array.isArray(data) ? data : []).map((u: any) => ({
          id: u.id || u._id,
          name: u.name || u.userName || '',
          email: u.email || '',
          phone: u.phone || '',
          role: u.role === 'admin' ? 'admin' : 'customer',
          status: 'active',
          totalOrders: 0,
          joinedDate: u.createdAt ? new Date(u.createdAt) : new Date(),
        }));
        setUsers(mapped);
      } catch (e: any) {
        setError(e?.message || 'Error fetching users');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [API_BASE]);

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phone.includes(searchQuery);
    
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const stats = {
    totalUsers: users.filter(u => u.role === 'customer').length,
    activeUsers: users.filter(u => u.status === 'active' && u.role === 'customer').length,
    blockedUsers: users.filter(u => u.status === 'blocked').length,
    admins: users.filter(u => u.role === 'admin').length,
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {loading && (
        <div className="mb-4 text-sm text-muted-foreground">Loading users…</div>
      )}
      {error && (
        <div className="mb-4 text-sm text-destructive">{error}</div>
      )}
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">User Management</h1>
        <p className="text-muted-foreground">Manage customer accounts and permissions</p>
      </div>

      {/* Stats Grid - Enhanced */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="border-2 card-elevated hover:border-primary transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <Users className="size-5 text-primary" />
              <Badge variant="secondary">{stats.totalUsers}</Badge>
            </div>
            <CardTitle className="text-lg">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Customer accounts</p>
          </CardContent>
        </Card>

        <Card className="border-2 card-elevated bg-primary/5 hover:border-primary transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="size-5 text-primary" />
              <Badge className="bg-primary text-primary-foreground">{stats.activeUsers}</Badge>
            </div>
            <CardTitle className="text-lg">Active Users</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>

        <Card className="border-2 card-elevated bg-destructive/5 hover:border-destructive transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <UserX className="size-5 text-destructive" />
              <Badge variant="destructive">{stats.blockedUsers}</Badge>
            </div>
            <CardTitle className="text-lg">Blocked Users</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Restricted access</p>
          </CardContent>
        </Card>

        <Card className="border-2 card-elevated bg-accent/10 hover:border-accent transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <Shield className="size-5 text-accent-foreground" />
              <Badge className="bg-accent text-accent-foreground">{stats.admins}</Badge>
            </div>
            <CardTitle className="text-lg">Administrators</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Admin accounts</p>
          </CardContent>
        </Card>
      </div>

      {/* User List */}
      <Card className="border-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">All Users</CardTitle>
              <CardDescription>Manage customer accounts and status</CardDescription>
            </div>
            <div className="flex gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <Tabs value={filterStatus} onValueChange={(v: string) => setFilterStatus(v as any)}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="blocked">Blocked</TabsTrigger>
            </TabsList>

            <TabsContent value={filterStatus} className="mt-0">
              {filteredUsers.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                    <UsersRound className="size-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No Users Found</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto">
                    {searchQuery ? 'No users match your search criteria.' : 'No users in this category yet.'}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border-2 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>User</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Orders</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{user.name}</p>
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <Mail className="size-3" />
                                {user.email}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Phone className="size-3" />
                              {user.phone}
                            </p>
                          </TableCell>
                          <TableCell>
                            {user.role === 'admin' ? (
                              <Badge className="bg-accent text-accent-foreground">
                                <Shield className="size-3 mr-1" />
                                Admin
                              </Badge>
                            ) : (
                              <Badge variant="outline">
                                Customer
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {user.status === 'active' ? (
                              <Badge className="bg-primary text-primary-foreground">
                                <CheckCircle className="size-3 mr-1" />
                                Active
                              </Badge>
                            ) : (
                              <Badge variant="destructive">
                                <Ban className="size-3 mr-1" />
                                Blocked
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{user.totalOrders}</Badge>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Calendar className="size-3" />
                              {user.joinedDate.toLocaleDateString()}
                            </p>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {user.role !== 'admin' && (
                                <Button
                                  size="sm"
                                  variant={user.status === 'active' ? 'destructive' : 'outline'}
                                >
                                  {user.status === 'active' ? (
                                    <>
                                      <Ban className="size-3 mr-1" />
                                      Block
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle className="size-3 mr-1" />
                                      Unblock
                                    </>
                                  )}
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
