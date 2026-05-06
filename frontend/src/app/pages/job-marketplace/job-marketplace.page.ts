import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { InfiniteScrollCustomEvent, RefresherCustomEvent } from '@ionic/angular';
import { Gig } from '../../models/gig.model';
import { GigService } from '../../services/api/gig/gig.service';
import { AuthService } from '../../services/api/auth/auth.service';
import { MessagesService } from '../../services/api/messages/messages.service';
import { ToastController } from '@ionic/angular';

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
  pageSize = 50;
  errorMessage = '';

  allGigs: Gig[] = [];
  filteredGigs: Gig[] = [];
  categories: string[] = ['All'];
  selectedCategory = 'All';
  currentUserId = localStorage.getItem('userId') || '';
  currentUserRole: 'freelancer' | 'client' | 'admin' = 'freelancer';

  // Modal state
  isDetailModalOpen = false;
  selectedGig: Gig | null = null;
  contactBusy = false;

  // Filter modal state (server-side filters)
  isFilterModalOpen = false;
  minPrice?: number;
  maxPrice?: number;
  locationFilter = '';

  constructor(
    private gigService: GigService,
    private authService: AuthService,
    private messagesService: MessagesService,
    private router: Router,
    private toastController: ToastController,
  ) {}

  ngOnInit() {
    this.currentUserRole = this.authService.getStoredUserRole();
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
    this.allGigs = [];
    this.filteredGigs = [];
    this.hasMoreGigs = true;
    this.currentPage = 1;

    this.loadGigsPage(1, null);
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
    this.isFilterModalOpen = true;
  }

  closeFilters(): void {
    this.isFilterModalOpen = false;
  }

  applyFilters(): void {
    this.closeFilters();
    this.loadInitialGigs();
  }

  clearFilters(): void {
    this.minPrice = undefined;
    this.maxPrice = undefined;
    this.locationFilter = '';
    this.closeFilters();
    this.loadInitialGigs();
  }

  viewGigDetails(gig: Gig) {
    this.selectedGig = gig;
    this.isDetailModalOpen = true;
  }

  hireGig(gig: Gig, event?: Event) {
    event?.stopPropagation();
    this.selectedGig = gig;
    this.isDetailModalOpen = true;
  }

  closeGigDetails() {
    this.isDetailModalOpen = false;
    this.selectedGig = null;
    this.contactBusy = false;
  }

  openContact() {
    const gig = this.selectedGig;
    if (!gig) {
      return;
    }

    this.closeGigDetails();

    window.setTimeout(() => {
      void this.startConversationForGig(gig);
    }, 250);
  }

  private async startConversationForGig(gig: Gig) {
    if (!gig.freelancer?.id) {
      return;
    }

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/job-marketplace' } });
      return;
    }

    if (this.currentUserRole !== 'client') {
      void this.presentToast('Only clients can contact freelancers from the marketplace.', 'warning');
      return;
    }

    if (this.contactBusy) {
      return;
    }

    this.contactBusy = true;
    this.messagesService.startConversation(this.currentUserId, gig.freelancer.id).subscribe({
      next: (response) => {
        const otherUser = response.other_user || {};
        this.contactBusy = false;
        void this.router.navigate(['/chat', response.conversation_id], {
          queryParams: {
            recipientId: otherUser.id || gig.freelancer.id,
            name: `${otherUser.first_name || ''} ${otherUser.last_name || ''}`.trim() || otherUser.email || gig.freelancer?.name || 'Freelancer',
            avatar: otherUser.avatar || gig.freelancer?.avatar || '',
            isOnline: otherUser.is_online ?? false,
          }
        }).then(() => {
          // Close the current window/tab after redirecting to chat
          window.close();
        }).catch(() => {
          // Fallback: if window.close() fails, just stay on chat page
        });
      },
      error: async () => {
        this.contactBusy = false;
        await this.presentToast('Unable to start a conversation right now.', 'danger');
      },
    });
  }

  isClient(): boolean {
    return this.currentUserRole === 'client';
  }

  get canContactSelectedGig(): boolean {
    return !!this.selectedGig?.freelancer?.id && this.isClient() && this.authService.isLoggedIn();
  }

  private async presentToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastController.create({
      message,
      duration: 2200,
      position: 'bottom',
      color,
    });
    await toast.present();
  }

  loadMoreGigs(event: InfiniteScrollCustomEvent) {
    if (this.isLoadingMore || !this.hasMoreGigs) {
      event.target.complete();
      return;
    }

    this.isLoadingMore = true;
    this.loadGigsPage(this.currentPage + 1, event.target);
  }

  doRefresh(event: RefresherCustomEvent) {
    this.loadInitialGigs();
    window.setTimeout(() => event.target.complete(), 250);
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

  private loadGigsPage(page: number, completionTarget?: { complete?: () => void; disabled?: boolean } | null): void {
    this.gigService.getGigs(
      this.searchQuery,
      this.selectedCategory,
      this.minPrice,
      this.maxPrice,
      this.locationFilter || undefined,
      page,
      this.pageSize
    ).subscribe({
      next: (response) => {
        const newGigs = this.transformGigs(response.gigs);
        this.allGigs = [...this.allGigs, ...newGigs];
        this.filteredGigs = [...this.allGigs];
        this.currentPage = page;
        this.hasMoreGigs = response.pagination.has_next;

        if (response.pagination.has_next && !completionTarget) {
          this.loadGigsPage(page + 1);
          return;
        }

        this.isLoading = false;
        this.isLoadingMore = false;
        completionTarget?.complete?.();
        if (completionTarget && !this.hasMoreGigs) {
          completionTarget.disabled = true;
        }
      },
      error: (error) => {
        console.error('Error loading gigs:', error);
        this.errorMessage = 'Failed to load gigs. Please try again.';
        this.isLoading = false;
        this.isLoadingMore = false;
        completionTarget?.complete?.();
      }
    });
  }
}
