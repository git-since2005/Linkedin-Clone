'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { usersAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import Header from '@/components/Header';
import { Search, User, Loader2 } from 'lucide-react';

interface User {
  _id: string;
  name: string;
  email: string;
  bio: string;
  profilePicture: string;
  followers: string[];
  following: string[];
  createdAt: string;
  updatedAt: string;
}

export default function SearchPage() {
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [isFollowing, setIsFollowing] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    if (currentUser) {
      const followingMap: { [key: string]: boolean } = {};
      currentUser.following.forEach(userId => {
        followingMap[userId] = true;
      });
      setIsFollowing(followingMap);
    }
  }, [currentUser]);

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setUsers([]);
      return;
    }

    setLoading(true);
    try {
      const response = await usersAPI.search(query);
      setUsers(response.data);
    } catch (error) {
      toast.error('Failed to search users');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId: string) => {
    if (!currentUser) {
      toast.error('Please login to follow users');
      return;
    }

    try {
      const response = await usersAPI.follow(userId);
      setIsFollowing(prev => ({
        ...prev,
        [userId]: response.data.isFollowing
      }));
      toast.success(response.data.isFollowing ? 'Following user' : 'Unfollowed user');
    } catch (error) {
      toast.error('Failed to follow/unfollow user');
    }
  };

  const handleUserClick = (userId: string) => {
    router.push(`/profile/${userId}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-2xl mx-auto pt-20 px-4 pb-8">
        {/* Search Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Search Users</h1>
          
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                handleSearch(e.target.value);
              }}
              placeholder="Search by name..."
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Search Results */}
        <div className="space-y-4">
          {loading && (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
            </div>
          )}

          {!loading && searchQuery && users.length === 0 && (
            <div className="card text-center py-8">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No users found</p>
            </div>
          )}

          {!loading && users.map(user => (
            <div key={user._id} className="card">
              <div className="flex items-center justify-between">
                <div 
                  className="flex items-center space-x-3 cursor-pointer"
                  onClick={() => handleUserClick(user._id)}
                >
                  <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-gray-900 hover:text-primary-600 transition-colors">
                      {user.name}
                    </h3>
                    <p className="text-sm text-gray-500">{user.email}</p>
                    {user.bio && (
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {user.bio}
                      </p>
                    )}
                    <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                      <span>{user.followers.length} followers</span>
                      <span>{user.following.length} following</span>
                      <span>Joined {formatDate(user.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {currentUser && currentUser._id !== user._id && (
                  <button
                    onClick={() => handleFollow(user._id)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      isFollowing[user._id]
                        ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                        : 'bg-primary-600 text-white hover:bg-primary-700'
                    }`}
                  >
                    {isFollowing[user._id] ? 'Unfollow' : 'Follow'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 