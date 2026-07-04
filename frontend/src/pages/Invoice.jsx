import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getInvoice } from '../api/postServiceApi.js';
import InvoiceSummary from '../components/InvoiceSummary.jsx';

function Invoice() {
  const { requestId } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadInvoice = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await getInvoice(requestId);
      setInvoice(data.invoice);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load invoice.');
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    loadInvoice();
  }, [loadInvoice]);

  if (loading) {
    return (
      <section className="panel panel-pad">
        <p className="text-sm text-slate-600">Loading invoice...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="alert-error p-6">
        {error}
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <InvoiceSummary invoice={invoice} />
      <Link
        to="/user/history"
        className="btn-secondary"
      >
        Back to Service History
      </Link>
    </div>
  );
}

export default Invoice;
