import { Component, OnInit } from '@angular/core';
import { PerfumeService } from '../services/perfume.service';

@Component({
  selector: 'app-perfumes',
  standalone: false,
  templateUrl: './perfumes.component.html',
  styleUrls: ['./perfumes.component.css'],
})
export class PerfumesComponent implements OnInit {
  perfume: any[] = [];
  filteredPerfumes: any[] = [];
  searchGender: string = '';
  selectedPriceRange: string = '';

  // Toast state
  showToast: boolean = false;
  toastMessage: string = '';
  toastType: 'success' | 'error' = 'success';

  constructor(private perfumeService: PerfumeService) {}

  ngOnInit(): void {
    this.getAllPerfumes();
  }

  getAllPerfumes(): void {
    this.perfumeService.getallperfume().subscribe({
      next: (data) => {
        this.perfume = data;
        this.filteredPerfumes = data;
      },
      error: (err) => console.error('Error fetching perfumes:', err),
    });
  }

  applyFilters(): void {
    let temp = [...this.perfume];

    if (this.searchGender) {
      temp = temp.filter(
        (p) => p.gender?.toLowerCase() === this.searchGender.toLowerCase()
      );
    }

    if (this.selectedPriceRange) {
      const [min, max] = this.selectedPriceRange.split('-').map(Number);
      temp = temp.filter((p) => p.price >= min && p.price <= max);
    }

    this.filteredPerfumes = temp;
  }

  // Add perfume to cart with toast
  addtocart(perfume: any): void {
    const uid = sessionStorage.getItem('uid');
    if (!uid) {
      this.showToastMessage('⚠️ Please log in to add items to your cart.', 'error');
      return;
    }

    const cartItem = {
      uid: Number(uid),
      id: perfume.pId || perfume.id,
      name: perfume.name,
      description: perfume.description,
      gender: perfume.gender,
      price: perfume.price,
      imageurl: perfume.imageUrl || perfume.imageurl,
    };

    this.perfumeService.addtocart(cartItem).subscribe({
      next: (response) => {
        this.showToastMessage('✅ Perfume added to cart successfully!', 'success');
      },
      error: (error) => {
        console.error('❌ Error adding to cart:', error);
        this.showToastMessage('❌ Failed to add perfume to cart.', 'error');
      },
    });
  }

  // Toast helper
  showToastMessage(message: string, type: 'success' | 'error') {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;

    setTimeout(() => {
      this.showToast = false;
    }, 3000); // Hide after 3 seconds
  }
}
