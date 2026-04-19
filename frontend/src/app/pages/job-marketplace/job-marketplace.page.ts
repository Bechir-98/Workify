import { Component, OnInit } from '@angular/core';
import { InfiniteScrollCustomEvent, RefresherCustomEvent } from '@ionic/angular';
import { Gig } from '../../models/gig.model';
import { GigService } from '../../services/api/gig/gig.service';

@Component({
  selector: 'app-job-marketplace',
  templateUrl: './job-marketplace.page.html',
  styleUrls: ['./job-marketplace.page.scss'],
  standalone: false,
})
export class JobMarketplacePage implements OnInit {
  searchQuery = '';
  isLoading = false;
  isLoadingMore = false;
  hasMoreGigs = true;
  currentPage = 1;
  pageSize = 20;
  errorMessage = '';

  allGigs: Gig[] = [];
  filteredGigs: Gig[] = [];
  categories: string[] = ['All'];
  selectedCategory = 'All';

  // Modal state
  isDetailModalOpen = false;
  selectedGig: Gig | null = null;

  constructor(private gigService: GigService) {}

  ngOnInit() {
    this.loadCategories();
    this.loadInitialGigs();
  }

  loadCategories() {
    this.gigService.getCategories().subscribe({
      next: (response) => {
        this.categories = ['All', ...response.categories];
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        // Fallback to default categories
        this.categories = ['All', 'Design', 'Writing', 'Development', 'Marketing', 'AI'];
      }
    });
  }

  loadInitialGigs() {
    this.isLoading = true;
    this.errorMessage = '';

    this.gigService.getGigs(
      this.searchQuery,
      this.selectedCategory,
      undefined,
      undefined,
      undefined,
      1,
      this.pageSize
    ).subscribe({
      next: (response) => {
        this.currentPage = 1;
        this.allGigs = this.transformGigs(response.gigs);
        this.filteredGigs = [...this.allGigs];
        this.hasMoreGigs = response.pagination.has_next;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading gigs:', error);
        this.errorMessage = 'Failed to load gigs. Please try again.';
        this.isLoading = false;
      }
    });
  }

  onSearchChange(event: any) {
    this.searchQuery = event?.detail?.value?.toLowerCase() || '';
    this.currentPage = 1;
    this.loadInitialGigs();
  }

  filterGigs() {
    // Filtering is now done server-side via API
    this.currentPage = 1;
    this.loadInitialGigs();
  }

  selectCategory(category: string) {
    this.selectedCategory = category;
    this.currentPage = 1;
    this.loadInitialGigs();
  }

  openFilters() {
    // TODO: Implement filter modal
    console.log('Open filters modal');
  }

  viewGigDetails(gig: Gig) {
    this.selectedGig = gig;
    this.isDetailModalOpen = true;
  }

  closeGigDetails() {
    this.isDetailModalOpen = false;
    this.selectedGig = null;
  }

  loadMoreGigs(event: InfiniteScrollCustomEvent) {
    if (this.isLoadingMore || !this.hasMoreGigs) {
      event.target.complete();
      return;
    }

    this.isLoadingMore = true;
    this.currentPage++;

    this.gigService.getGigs(
      this.searchQuery,
      this.selectedCategory,
      undefined,
      undefined,
      undefined,
      this.currentPage,
      this.pageSize
    ).subscribe({
      next: (response) => {
        const newGigs = this.transformGigs(response.gigs);
        this.allGigs = [...this.allGigs, ...newGigs];
        this.filteredGigs = [...this.allGigs];
        this.hasMoreGigs = response.pagination.has_next;
        this.isLoadingMore = false;
        event.target.complete();

        if (!this.hasMoreGigs) {
          event.target.disabled = true;
        }
      },
      error: (error) => {
        console.error('Error loading more gigs:', error);
        this.currentPage--; // Revert page number on error
        this.isLoadingMore = false;
        event.target.complete();
      }
    });
  }

  doRefresh(event: RefresherCustomEvent) {
    this.currentPage = 1;
    this.hasMoreGigs = true;

    this.gigService.getGigs(
      this.searchQuery,
      this.selectedCategory,
      undefined,
      undefined,
      undefined,
      1,
      this.pageSize
    ).subscribe({
      next: (response) => {
        this.allGigs = this.transformGigs(response.gigs);
        this.filteredGigs = [...this.allGigs];
        this.hasMoreGigs = response.pagination.has_next;
        event.target.complete();
      },
      error: (error) => {
        console.error('Error refreshing gigs:', error);
        event.target.complete();
      }
    });
  }

  trackByGigId(index: number, gig: Gig): string {
    return gig.id || `${index}`;
  }

  private transformGigs(apiGigs: any[]): Gig[] {
    return apiGigs.map((gig) => {
      const gigId = gig.id || gig._id || '';
      const freelancer = gig.freelancer || {};

      return {
        ...gig,
        id: gigId,
        title: gig.title || '',
        description: gig.description || '',
        category: gig.category || 'Other',
        price: Number(gig.price ?? 0),
        location: gig.location || 'Remote',
        rating: Number(gig.rating ?? 0),
        delivery: gig.delivery || '3 days',
        freelancer: {
          id: freelancer.id || gig.freelancer_id || '',
          name: freelancer.name || gig.freelancer_name || 'Unknown',
          avatar: freelancer.avatar || gig.freelancer_avatar
        },
        tags: Array.isArray(gig.tags) ? gig.tags : [],
        status: gig.status || 'active',
        created_at: gig.created_at || '',
        updated_at: gig.updated_at || '',
        views: Number(gig.views ?? 0),
        orders: Number(gig.orders ?? 0),
        image: gig.image || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=640&q=80'
      };
    });
  }
}
