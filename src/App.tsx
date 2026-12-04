import { useCallback, useState } from 'react';
import { Layout, type PageId } from '@/components/Layout';
import { Dashboard } from '@/pages/Dashboard';
import { ClientsPage } from '@/pages/ClientsPage';
import { InvoicesPage, InvoicePrintView } from '@/pages/InvoicesPage';
import { ScriptsPage } from '@/pages/ScriptsPage';
import { ToolsPage } from '@/pages/ToolsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { downloadJson, uid } from '@/lib/format';
import type { ActivityEntry, Client, Invoice, InvoiceStatus } from '@/lib/types';

const STORAGE_PREFIX = 'barakah-workspace';
const KEYS = {
  clients: `${STORAGE_PREFIX}-clients`,
  invoices: `${STORAGE_PREFIX}-invoices`,
  activity: `${STORAGE_PREFIX}-activity`,
};

interface Snapshot {
  clients: Client[];
  invoices: Invoice[];
  activity: ActivityEntry[];
}

export default function App() {
  const [page, setPage] = useState<PageId>('dashboard');
  const [clients, setClients, resetClients] = useLocalStorage<Client[]>(KEYS.clients, []);
  const [invoices, setInvoices, resetInvoices] = useLocalStorage<Invoice[]>(KEYS.invoices, []);
  const [activity, setActivity, resetActivity] = useLocalStorage<ActivityEntry[]>(KEYS.activity, []);
  const [printingInvoice, setPrintingInvoice] = useState<Invoice | null>(null);
  const [pendingInvoiceClientId, setPendingInvoiceClientId] = useState<string | undefined>(undefined);

  const addActivity = useCallback(
    (message: string) => {
      setActivity((prev) => [
        { id: uid(), message, date: new Date().toISOString() },
        ...prev,
      ]);
    },
    [setActivity]
  );

  const addClient = useCallback(
    (client: Client) => {
      setClients((prev) => [client, ...prev]);
      addActivity(`Client ajouté : ${client.name}`);
    },
    [setClients, addActivity]
  );

  const saveInvoice = useCallback(
    (invoice: Invoice) => {
      setInvoices((prev) => {
        const exists = prev.some((i) => i.id === invoice.id);
        return exists ? prev.map((i) => (i.id === invoice.id ? invoice : i)) : [invoice, ...prev];
      });
    },
    [setInvoices]
  );

  const updateStatus = useCallback(
    (id: string, status: InvoiceStatus) => {
      setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    },
    [setInvoices]
  );

  // Impression : on affiche la facture sélectionnée dans la vue print puis on lance window.print()
  function printInvoice(invoice: Invoice) {
    setPrintingInvoice(invoice);
    setTimeout(() => {
      window.print();
      setPrintingInvoice(null);
    }, 100);
  }

  function handleExport() {
    downloadJson(
      { app: 'barakah-workspace', exportedAt: new Date().toISOString(), clients, invoices, activity },
      `sidq-${new Date().toISOString().slice(0, 10)}.json`
    );
  }

  function handleImport(json: string): boolean {
    try {
      const parsed = JSON.parse(json) as Partial<Snapshot>;
      if (!parsed || typeof parsed !== 'object') return false;
      if (Array.isArray(parsed.clients)) setClients(parsed.clients);
      if (Array.isArray(parsed.invoices)) setInvoices(parsed.invoices);
      if (Array.isArray(parsed.activity)) setActivity(parsed.activity);
      if (!Array.isArray(parsed.clients) && !Array.isArray(parsed.invoices) && !Array.isArray(parsed.activity)) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  function handleReset() {
    resetClients();
    resetInvoices();
    resetActivity();
  }

  return (
    <Layout page={page} onNavigate={setPage}>
      {page === 'dashboard' && (
        <Dashboard clients={clients} invoices={invoices} activity={activity} />
      )}
      {page === 'clients' && (
        <ClientsPage
          clients={clients}
          onAddClient={addClient}
          onCreateInvoice={(clientId) => {
            setPendingInvoiceClientId(clientId);
            setPage('invoices');
          }}
        />
      )}
      {page === 'invoices' && (
        <InvoicesPage
          invoices={invoices}
          clients={clients}
          onSaveInvoice={saveInvoice}
          onUpdateStatus={updateStatus}
          onAddActivity={addActivity}
          onPrint={printInvoice}
          startClientId={pendingInvoiceClientId}
          onConsumedStartClient={() => setPendingInvoiceClientId(undefined)}
        />
      )}
      {page === 'scripts' && <ScriptsPage />}
      {page === 'tools' && <ToolsPage />}
      {page === 'settings' && (
        <SettingsPage onExport={handleExport} onImport={handleImport} onReset={handleReset} />
      )}

      {/* Rendu hors écran de la facture à imprimer */}
      {printingInvoice && (
        <div className="fixed -left-[9999px] top-0 w-[800px]">
          <InvoicePrintView invoice={printingInvoice} clients={clients} />
        </div>
      )}
    </Layout>
  );
}
