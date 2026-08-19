import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';

const Dashboard   = lazy(() => import('./pages/Dashboard'));
const AddRecord   = lazy(() => import('./pages/AddRecord'));
const AllRecords  = lazy(() => import('./pages/AllRecords'));
const Analytics   = lazy(() => import('./pages/Analytics'));
const Benchmarks  = lazy(() => import('./pages/Benchmarks'));
const DeleteRecord= lazy(() => import('./pages/DeleteRecord'));
const FarmTwin = lazy(() => import('./pages/PortfolioOptimizer'));

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <AppShell>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/"           element={<Dashboard />}    />
          <Route path="/add"        element={<AddRecord />}    />
          <Route path="/records"    element={<AllRecords />}   />
          <Route path="/analytics"  element={<Analytics />}   />
          <Route path="/benchmarks" element={<Benchmarks />}  />
          <Route path="/delete"     element={<DeleteRecord />} />
          <Route path="/farm-twin"  element={<FarmTwin />} />
          <Route path="/optimizer"  element={<FarmTwin />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}
