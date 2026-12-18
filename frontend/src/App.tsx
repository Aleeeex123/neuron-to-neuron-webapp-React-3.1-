import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';
import Home from './pages/Home';
import Lab from './pages/Lab';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import RunDetail from './pages/RunDetail';
import Simulator from './pages/Simulator';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/simulator" element={<Simulator />} />
          <Route path="/login" element={<Login />} />
          <Route path="/lab" element={<PrivateRoute><Lab /></PrivateRoute>} />
          <Route path="/runs/:id" element={<PrivateRoute><RunDetail /></PrivateRoute>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}