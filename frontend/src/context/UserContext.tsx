import React, { createContext, useContext, useState } from 'react';

interface UserContextType {
  username:  string;
  avatar:    string;
  isJoined:  boolean;
  join:      (username: string) => Promise<{ success: boolean; error?: string }>;
}

const UserContext = createContext<UserContextType>({
  username: '', avatar: '🌱', isJoined: false,
  join: async () => ({ success: false })
});

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [username, setUsername] = useState('');
  const [avatar,   setAvatar]   = useState('🌱');
  const [isJoined, setIsJoined] = useState(false);

  const join = async (name: string) => {
    try {
      const { joinPlatform } = await import('../api');
      const res = await joinPlatform(name);
      setUsername(res.data.username);
      setAvatar(res.data.avatar);
      setIsJoined(true);
      localStorage.setItem('mb_username', res.data.username);
      localStorage.setItem('mb_avatar',   res.data.avatar);
      return { success: true };
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Something went wrong. Try again.';
      return { success: false, error: msg };
    }
  };

  return (
    <UserContext.Provider value={{ username, avatar, isJoined, join }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);