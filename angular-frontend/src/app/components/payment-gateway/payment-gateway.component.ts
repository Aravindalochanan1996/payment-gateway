import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentService } from '../../services/payment.service';

interface HistoryItem {
  localTransactionId: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
}

@Component({
  selector: 'app-payment-gateway',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment-gateway.component.html',
  styleUrl: './payment-gateway.component.scss'
})
export class PaymentGatewayComponent implements OnInit {
  // Form inputs - Process Payment
  amount: number = 100;
  currency: string = 'USD';
  paymentMethod: string = 'credit_card';
  customerEmail: string = 'test@example.com';
  customerName: string = 'John Doe';
  description: string = 'Test Payment';

  // Form inputs - Payment Operations
  transactionId: string = '';
  refundAmount: number | null = null;

  // Form inputs - History
  historyLimit: number = 10;
  historyOffset: number = 0;

  // API Configuration
  apiUrl: string = 'http://localhost:5000';

  // Response and UI state
  response: any = null;
  responseError: boolean = false;
  isLoading: boolean = false;
  historyItems: HistoryItem[] = [];

  // Supported options
  currencies = ['USD', 'EUR', 'GBP', 'INR'];
  paymentMethods = [
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'debit_card', label: 'Debit Card' },
    { value: 'digital_wallet', label: 'Digital Wallet' },
    { value: 'bank_transfer', label: 'Bank Transfer' }
  ];

  constructor(private paymentService: PaymentService) {}

  ngOnInit() {
    this.checkHealth();
  }

  /**
   * Process payment
   */
  processPayment() {
    this.isLoading = true;
    this.response = null;

    if (!this.amount || !this.currency || !this.paymentMethod || !this.customerEmail) {
      this.showError({ message: 'Please fill all required fields' });
      return;
    }

    const paymentData = {
      amount: this.amount,
      currency: this.currency,
      paymentMethod: this.paymentMethod,
      customer: {
        email: this.customerEmail,
        name: this.customerName
      },
      description: this.description,
      orderId: `ORDER-${Date.now()}`
    };

    this.paymentService.processPayment(paymentData).subscribe({
      next: (response) => {
        // Store transaction ID for easy access
        if (response.transactionId) {
          this.transactionId = response.transactionId;
        }
        this.showResponse(response, false);
      },
      error: (error) => {
        this.showError(error.error || { message: 'Payment processing failed' });
      }
    });
  }

  /**
   * Check payment status
   */
  checkStatus() {
    this.isLoading = true;
    this.response = null;

    if (!this.transactionId) {
      this.showError({ message: 'Please enter a transaction ID' });
      return;
    }

    this.paymentService.checkPaymentStatus(this.transactionId).subscribe({
      next: (response) => {
        this.showResponse(response, false);
      },
      error: (error) => {
        this.showError(error.error || { message: 'Failed to fetch payment status' });
      }
    });
  }

  /**
   * Refund payment
   */
  refundPayment() {
    this.isLoading = true;
    this.response = null;

    if (!this.transactionId) {
      this.showError({ message: 'Please enter a transaction ID' });
      return;
    }

    const refundData = {
      transactionId: this.transactionId,
      amount: this.refundAmount ? this.refundAmount : undefined
    };

    this.paymentService.refundPayment(refundData).subscribe({
      next: (response) => {
        this.showResponse(response, false);
      },
      error: (error) => {
        this.showError(error.error || { message: 'Refund processing failed' });
      }
    });
  }

  /**
   * Fetch payment history
   */
  fetchHistory() {
    this.isLoading = true;
    this.response = null;

    this.paymentService
      .getPaymentHistory({
        limit: this.historyLimit,
        offset: this.historyOffset
      })
      .subscribe({
        next: (response) => {
          this.historyItems = response.data || [];
          this.showResponse(response, false);
        },
        error: (error) => {
          this.showError(error.error || { message: 'Failed to fetch history' });
        }
      });
  }

  /**
   * Check server health
   */
  checkHealth() {
    this.isLoading = true;
    this.paymentService.checkServerHealth(this.apiUrl).subscribe({
      next: (response) => {
        this.showResponse(response, false);
      },
      error: (error) => {
        this.showError({
          message: `Server Error: ${error.message || 'Server is not responding'}`
        });
      }
    });
  }

  /**
   * Update API URL
   */
  updateApiUrl() {
    this.paymentService.setApiUrl(this.apiUrl);
    this.checkHealth();
  }

  /**
   * Show response
   */
  private showResponse(data: any, isError: boolean) {
    this.response = data;
    this.responseError = isError;
    this.isLoading = false;
  }

  /**
   * Show error
   */
  private showError(error: any) {
    this.response = error;
    this.responseError = true;
    this.isLoading = false;
  }

  /**
   * Copy to clipboard
   */
  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      alert('Copied to clipboard!');
    });
  }

  /**
   * Format JSON response for display
   */
  getResponseJson(): string {
    return JSON.stringify(this.response, null, 2);
  }
}
