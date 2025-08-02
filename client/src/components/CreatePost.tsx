'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';
import { Send, Loader2 } from 'lucide-react';

interface CreatePostForm {
  content: string;
}

interface CreatePostProps {
  onCreatePost: (content: string) => Promise<void>;
}

export default function CreatePost({ onCreatePost }: CreatePostProps) {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
  } = useForm<CreatePostForm>();

  const content = watch('content', '');
  const characterCount = content.length;
  const maxCharacters = 1000;

  const onSubmit = async (data: CreatePostForm) => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      await onCreatePost(data.content);
      reset();
    } catch (error) {
      // Error is handled by the parent component
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card">
      <div className="flex items-start space-x-3">
        <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-white font-medium text-sm">
            {user?.name?.charAt(0).toUpperCase()}
          </span>
        </div>
        
        <div className="flex-1 min-w-0">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-3">
              <textarea
                {...register('content', {
                  required: 'Post content is required',
                  maxLength: {
                    value: maxCharacters,
                    message: `Post cannot be more than ${maxCharacters} characters`,
                  },
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                placeholder="What's on your mind?"
                rows={3}
                disabled={isSubmitting}
              />
              {errors.content && (
                <p className="text-red-500 text-sm mt-1">{errors.content.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                {characterCount}/{maxCharacters} characters
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting || !content.trim() || characterCount > maxCharacters}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>Post</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
} 