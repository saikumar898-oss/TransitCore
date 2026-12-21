import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { DemoStateProvider } from './context/DemoStateContext';
import { AppRoutes } from './routes/AppRoutes';

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <DemoStateProvider>
          <AppRoutes />
        </DemoStateProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
