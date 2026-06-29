/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { MarketInfo } from './pages/MarketInfo';
import { ForageManagement } from './pages/ForageManagement';
import { AiAssistant } from './pages/AiAssistant';
import { AdditiveStore } from './pages/AdditiveStore';
import { CustomerCenter } from './pages/CustomerCenter';
import { MyCowCalculator } from './pages/MyCowCalculator';
import { FarmManager } from './pages/FarmManager';
import { NationalMarket } from './pages/NationalMarket';
import { Auth } from './pages/Auth';

export default function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="market" element={<MarketInfo />} />
            <Route path="forage" element={<ForageManagement />} />
            <Route path="ai-assistant" element={<AiAssistant />} />
            <Route path="additive" element={<AdditiveStore />} />
            <Route path="customer-center" element={<CustomerCenter />} />
            <Route path="cow-calculator" element={<MyCowCalculator />} />
            <Route path="farm-manager" element={<FarmManager />} />
            <Route path="national-market" element={<NationalMarket />} />
            <Route path="auth" element={<Auth />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  );
}
