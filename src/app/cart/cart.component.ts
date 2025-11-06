import { Component, OnInit } from '@angular/core';
import { CartService } from '../services/cart.service';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
  standalone: false,
})
export class CartComponent implements OnInit {
  cartItems: any[] = [];
  totalPrice: number = 0;
  showToast: boolean = false;
  toastMessage: string = '';
  uid: number | null = null;

  constructor(
    private cartService: CartService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.uid = this.userService.getUserId();
    if (this.uid) {
      this.loadCart();
    } else {
      alert('⚠️ Please log in to view your cart.');
    }
  }

  // ✅ Load all items in the cart for the logged-in user
  loadCart(): void {
    if (!this.uid) return;

    this.cartService.getCartItems(this.uid).subscribe({
      next: (response: any) => {
        this.cartItems = response;
        this.calculateTotal();
      },
      error: (err) => {
        console.error('Error loading cart:', err);
      },
    });
  }

  // ✅ Remove an item from the cart
  deleteItem(cartId: number): void {
    if (confirm('Are you sure you want to remove this item?')) {
      this.cartService.deleteCartItem(cartId).subscribe({
        next: () => {
          this.cartItems = this.cartItems.filter(
            (item) => item.cartid !== cartId
          );
          this.calculateTotal();
          this.showToastMessage('🗑️ Item removed successfully!');
        },
        error: (err) => {
          console.error('Error deleting item:', err);
        },
      });
    }
  }

  // ✅ Calculate total cart price
  calculateTotal(): void {
    this.totalPrice = this.cartItems.reduce(
      (total, item) => total + (item.price || 0),
      0
    );
  }

  // ✅ Show toast notification
  showToastMessage(message: string): void {
    this.toastMessage = message;
    this.showToast = true;
    setTimeout(() => (this.showToast = false), 2000);
  }
}
