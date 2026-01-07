import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PaymentRequest {
  amount: number;
  currency: string;
  paymentMethod: string;
  customer: {
    email: string;
    name: string;
  };
  description: string;
  orderId: string;
}

export interface RefundRequest {
  transactionId: string;
  amount?: number;
}

export interface HistoryParams {
  limit: number;
  offset: number;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private apiUrl = 'http://localhost:5000/api/payments';

  constructor(private http: HttpClient) {}

  setApiUrl(url: string) {
    this.apiUrl = url + '/api/payments';
  }

  processPayment(paymentData: PaymentRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/process`, paymentData);
  }

  checkPaymentStatus(transactionId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${transactionId}`);
  }

  refundPayment(refundData: RefundRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/refund`, refundData);
  }

  getPaymentHistory(params: HistoryParams): Observable<any> {
    const queryParams = `?limit=${params.limit}&offset=${params.offset}`;
    return this.http.get(`${this.apiUrl}${queryParams}`);
  }

  checkServerHealth(baseUrl: string): Observable<any> {
    return this.http.get(`${baseUrl}/health`);
  }
}
