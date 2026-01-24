import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import Today from './Today';
import { Layout } from '@/components/Layout';

const Index = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <span className="text-4xl animate-pulse">🎯</span>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <Layout>
      <Today />
    </Layout>
  );
};

export default Index;
