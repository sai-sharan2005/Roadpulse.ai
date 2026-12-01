import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types/incident';
import { cloudwatch } from '../services/aws/cloudwatchService';

interface AuthContextType {
  user: UserProfile;
  setRole: (role: 'CITIZEN' | 'AUTHORITY' | 'ADMIN') => void;
  isAuthenticated: boolean;
  cognitoToken: string;
}

const DEFAULT_CITIZEN: UserProfile = {
  id: 'usr_cog_citizen_901',
  name: 'Aditya Sharma',
  email: 'aditya.sharma@smartcity.org',
  role: 'CITIZEN'
};

const DEFAULT_AUTHORITY: UserProfile = {
  id: 'usr_cog_auth_441',
  name: 'Insp. Vikram Rathod',
  email: 'v.rathod@trafficofficer.gov.in',
  role: 'AUTHORITY',
  department: 'Hyderabad Traffic Police Command Center',
  badgeNumber: 'TS-TP-4091'
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(DEFAULT_AUTHORITY);
  const [cognitoToken, setCognitoToken] = useState<string>('eyJraWQiOiJhcC1zb3V0aC0x...aws-cognito-jwt');

  const setRole = (role: 'CITIZEN' | 'AUTHORITY' | 'ADMIN') => {
    if (role === 'CITIZEN') {
      setUser(DEFAULT_CITIZEN);
    } else {
      setUser({
        ...DEFAULT_AUTHORITY,
        role
      });
    }

    cloudwatch.log({
      service: 'COGNITO',
      level: 'INFO',
      message: `Cognito Role switched to ${role} (Sub: ${role === 'CITIZEN' ? DEFAULT_CITIZEN.id : DEFAULT_AUTHORITY.id})`,
      requestId: `cog-role-${Date.now()}`
    });
  };

  useEffect(() => {
    // Generate dummy Cognito JWT token
    const token = `eyJhbGciOiJSUzI1NiIsImtpZCI6ImFwLXNvdXRoLTF...${Math.random().toString(36).substring(2)}`;
    setCognitoToken(token);
  }, [user.role]);

  return (
    <AuthContext.Provider value={{ user, setRole, isAuthenticated: true, cognitoToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
