import React from 'react';
import { User, Heart, Sparkles, MessageSquareHeart } from 'lucide-react';

interface PersonalInfoProps {
  recipientName: string;
  senderName: string;
  birthdayWish: string;
  thankYouMessage: string;
  onChange: (fields: Partial<{
    recipientName: string;
    senderName: string;
    birthdayWish: string;
    thankYouMessage: string;
  }>) => void;
}

export const PersonalInfoSection: React.FC<PersonalInfoProps> = ({
  recipientName,
  senderName,
  birthdayWish,
  thankYouMessage,
  onChange,
}) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Recipient Name */}
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-purple-400" />
            <span>Birthday Person's Name</span>
            <span className="text-amber-400 font-bold">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Alex, Sarah, Kavin"
            value={recipientName}
            onChange={(e) => onChange({ recipientName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-purple-500/80 focus:ring-1 focus:ring-purple-500/50 text-white text-sm placeholder:text-zinc-400 transition outline-none"
          />
        </div>

        {/* Sender Name */}
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-pink-400" />
            <span>Your Name (Sender)</span>
            <span className="text-amber-400 font-bold">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Chris, Maya & The Gang"
            value={senderName}
            onChange={(e) => onChange({ senderName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-pink-500/80 focus:ring-1 focus:ring-pink-500/50 text-white text-sm placeholder:text-zinc-400 transition outline-none"
          />
        </div>
      </div>

      {/* Birthday Wish */}
      <div>
        <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Personalized Birthday Wish</span>
          <span className="text-amber-400 font-bold">*</span>
        </label>
        <textarea
          rows={3}
          placeholder="Write your primary heartfelt birthday message here. This will be revealed in Chapter 1 upon unlocking..."
          value={birthdayWish}
          onChange={(e) => onChange({ birthdayWish: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/50 text-white text-sm placeholder:text-zinc-400 transition outline-none resize-none"
        />
      </div>

      {/* Thank You Message */}
      <div>
        <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
          <MessageSquareHeart className="w-3.5 h-3.5 text-purple-400" />
          <span>Final Thank-You Message</span>
          <span className="text-amber-400 font-bold">*</span>
        </label>
        <textarea
          rows={2}
          placeholder="Your closing message shown in the grand finale credits..."
          value={thankYouMessage}
          onChange={(e) => onChange({ thankYouMessage: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-purple-500/80 focus:ring-1 focus:ring-purple-500/50 text-white text-sm placeholder:text-zinc-400 transition outline-none resize-none"
        />
      </div>
    </div>
  );
};

