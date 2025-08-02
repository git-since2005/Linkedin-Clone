'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { usersAPI, postsAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import Header from '@/components/Header';
import PostCard from '@/components/PostCard';
import { Loader2, User, Calendar, Users, Edit } from 'lucide-react';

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

interface Post {
  _id: string;
  content: string;
  author: {
    _id: string;
    name: string;
    email: string;
    profilePicture: string;
  };
  likes: string[];
  comments: Array<{
    _id: string;
    user: {
      _id: string;
      name: string;
      email: string;
      profilePicture: string;
    };
    content: string;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const userId = params.id as string;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await usersAPI.getProfile(userId);
        setUser(response.data.user);
        setPosts(response.data.posts);
        setIsFollowing(currentUser?.following?.includes(userId) || false);
      } catch (error) {
        toast.error('Failed to load profile');
        router.push('/');
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchProfile();
    }
  }, [userId, currentUser, router]);

  const handleFollow = async () => {
    if (!currentUser) {
      toast.error('Please login to follow users');
      return;
    }

    try {
      const response = await usersAPI.follow(userId);
      setIsFollowing(response.data.isFollowing);
      setUser(prev => prev ? { ...prev, followers: response.data.user.followers } : null);
      toast.success(response.data.isFollowing ? 'Following user' : 'Unfollowed user');
    } catch (error) {
      toast.error('Failed to follow/unfollow user');
    }
  };

  const handleLike = async (postId: string) => {
    try {
      const response = await postsAPI.like(postId);
      setPosts(prev =>
        prev.map(post =>
          post._id === postId ? response.data : post
        )
      );
    } catch (error) {
      toast.error('Failed to like post');
    }
  };

  const handleDelete = async (postId: string) => {
    try {
      await postsAPI.delete(postId);
      setPosts(prev => prev.filter(post => post._id !== postId));
      toast.success('Post deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete post');
    }
  };

  const handleComment = async (postId: string, content: string) => {
    try {
      const response = await postsAPI.comment(postId, { content });
      setPosts(prev =>
        prev.map(post =>
          post._id === postId ? response.data : post
        )
      );
      toast.success('Comment added successfully!');
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-2xl mx-auto pt-20 px-4">
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-2xl mx-auto pt-20 px-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">User not found</h1>
          </div>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser && currentUser._id === user._id;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-2xl mx-auto pt-20 px-4 pb-8">
        {/* Profile Header */}
        <div className="card mb-6">
          <div className="flex items-start space-x-4">
            <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-2xl">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                {!isOwnProfile && currentUser && (
                  <button
                    onClick={handleFollow}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      isFollowing
                        ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                        : 'bg-primary-600 text-white hover:bg-primary-700'
                    }`}
                  >
                    {isFollowing ? 'Unfollow' : 'Follow'}
                  </button>
                )}
              </div>
              
              <p className="text-gray-600 mb-3">{user.email}</p>
              
              {user.bio && (
                <p className="text-gray-700 mb-4">{user.bio}</p>
              )}
              
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>Joined {formatDate(user.createdAt)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users className="h-4 w-4" />
                  <span>{user.followers.length} followers</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users className="h-4 w-4" />
                  <span>{user.following.length} following</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Posts Section */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">Posts</h2>
          
          {posts.length === 0 ? (
            <div className="card text-center py-8">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No posts yet</p>
            </div>
          ) : (
            posts.map(post => (
              <PostCard
                key={post._id}
                post={post}
                currentUser={currentUser}
                onLike={handleLike}
                onDelete={handleDelete}
                onComment={handleComment}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
} 