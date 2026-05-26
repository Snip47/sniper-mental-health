import React, { createContext, useContext, useState, useEffect } from 'react';
import { joinPlatform } from '../api';

interface UserContextType {
  username: string;
  avatar:   string;
  loading:  boolean;
}

const UserContext = createContext<UserContextType>({
  username: '', avatar: '🌱', loading: true
});

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [username, setUsername] = useState('');
  const [avatar,   setAvatar]   = useState('🌱');
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('mb_username');
    joinPlatform(saved || undefined)
      .then(res => {
        setUsername(res.data.username);
        setAvatar(res.data.avatar);
        localStorage.setItem('mb_username', res.data.username);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <UserContext.Provider value={{ username, avatar, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);