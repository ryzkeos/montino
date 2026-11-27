import { useEffect, useState } from 'react';
import { payments_api } from '../../services/api';
import { ApiError } from '../../services/api_client';
import type { Business, Payment, Ticket } from '../../types/api';
import { Button } from '../common/button';
import { Banner } from '../common/banner';
import { Modal } from '../common/modal';
import { Skeleton } from '../common/skeleton';
import { ReceiptSheet } from './receipt_sheet';

interface ReceiptModalProps {
  payment_id: number | null;
  on_close: () => void;
}

interface ReceiptData {
  payment: Payment;
  ticket: Ticket;
  business: Business;
}

export function ReceiptModal({ payment_id, on_close }: ReceiptModalProps) {
  const [data, set_data] = useState<ReceiptData | null>(null);
  const [error, set_error] = useState<string | null>(null);

  useEffect(() => {
    set_data(null);
    set_error(null);
    if (payment_id === null) return undefined;
    const controller = new AbortController();
    payments_api
      .get(payment_id, controller.signal)
      .then(set_data)
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        set_error(caught instanceof ApiError ? caught.message : 'Something Went Wrong. Try Again');
      });
    return () => controller.abort();
  }, [payment_id]);

  return (
    <Modal
      open={payment_id !== null}
      title="Official Receipt"
      onClose={on_close}
      footer={
        <>
          <Button onClick={on_close}>Close</Button>
          <Button variant="primary" icon="printer" disabled={!data} onClick={() => window.print()}>Print</Button>
        </>
      }
    >
      {error ? <Banner tone="error">{error}</Banner> : data ? <ReceiptSheet {...data} /> : <Skeleton height="18rem" />}
    </Modal>
  );
}
