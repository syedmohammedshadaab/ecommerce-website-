import { Component, OnInit } from '@angular/core';
import { PerfumeService } from '../services/perfume.service';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-search-perfume',
  templateUrl: './search-perfume.component.html',
  styleUrls: ['./search-perfume.component.css'],
  standalone: false,
})
export class SearchPerfumeComponent implements OnInit {
  perfumes: any[] = [];
  filteredPerfumes: any[] = [];

  searchName: string = '';
  searchGender: string = '';
  selectedPriceRange: string = '';

  constructor(
    private perfumeService: PerfumeService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadAllPerfumes();
  }

  loadAllPerfumes(): void {
    this.perfumeService.getallperfume().subscribe({
      next: (data) => {
        this.perfumes = data;
        this.filteredPerfumes = data;
      },
      error: (err) => console.error('❌ Error fetching perfumes:', err),
    });
  }

  applyFilters(): void {
    let filtered = [...this.perfumes];

    // 🔹 Filter by name
    if (this.searchName.trim()) {
      const name = this.searchName.toLowerCase();
      filtered = filtered.filter((p) => p.name.toLowerCase().includes(name));
    }

    // 🔹 Filter by gender
    if (this.searchGender) {
      filtered = filtered.filter(
        (p) => p.gender.toLowerCase() === this.searchGender.toLowerCase()
      );
    }

    // 🔹 Filter by price
    if (this.selectedPriceRange) {
      const [min, max] = this.selectedPriceRange.split('-').map(Number);
      filtered = filtered.filter((p) => p.price >= min && p.price <= max);
    }

    this.filteredPerfumes = filtered;
  }

  // ✅ Add to Cart functionality
  addToCart(perfume: any): void {
    const uid = this.userService.getUserId(); // Get logged-in user ID
    console.log('🧠 Current UID:', uid);

    if (!uid) {
      alert('⚠️ Please log in to add items to your cart.');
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
        console.log('✅ Added to cart:', response);
        alert('✅ Perfume added to cart successfully!');
      },
      error: (error) => {
        console.error('❌ Error adding to cart:', error);
        alert('❌ Failed to add perfume to cart.');
      },
    });
  }
}
