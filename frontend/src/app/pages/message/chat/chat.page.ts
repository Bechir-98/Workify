import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MessagesService, Message, OtherUser } from '../../../services/api/messages/messages.service';

export interface Contact {
  id: string;
  name: string;
  avatarSeed?: string;
  avatarIcon?: string;
  avatarBg?: string;
  role: string;
  isOnline: boolean;
}

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  standalone: false,
})
export class ChatPage implements OnInit, AfterViewChecked {
  @ViewChild('messageList') messageList!: ElementRef;

  newMessage = '';
  private shouldScroll = false;
  loading = true;
  error: string | null = null;

  contact!: Contact;
  messages: Message[] = [];
  conversationId: string | null = null;
  currentUserId = localStorage.getItem('userId') || 'mock-user-id';

  // Mock contacts — in a real app this would come from a service
  private contacts: Contact[] = [
    { id: '1', name: 'Alex Morgan',        avatarSeed: 'Alex',   role: 'Logo Designer',      isOnline: true  },
    { id: '2', name: 'Sarah Chen',         avatarSeed: 'Sarah',  role: 'Full-Stack Dev',     isOnline: true  },
    { id: '3', name: 'FreelanceHub Admin', avatarIcon: 'shield-checkmark-outline', avatarBg: 'icon-blue', role: 'Support', isOnline: true },
    { id: '4', name: 'Mark Wilson',        avatarSeed: 'Wilson', role: 'UI/UX Designer',     isOnline: false },
    { id: '5', name: 'Digital Store',      avatarIcon: 'bag-handle-outline', avatarBg: 'icon-amber', role: 'Marketplace', isOnline: false },
  ];

  constructor(
    private route: ActivatedRoute,
    private messagesService: MessagesService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') || '1';
    this.contact = this.contacts.find(c => c.id === id) || this.contacts[0];
    this.conversationId = id;
    
    this.loadMessages();
  }

  loadMessages() {
    this.loading = true;
    this.error = null;

    if (!this.conversationId) {
      this.error = 'Invalid conversation';
      this.loading = false;
      return;
    }

    this.messagesService.getMessages(this.conversationId, this.currentUserId).subscribe({
      next: (response) => {
        console.log('✅ Messages loaded:', response);
        this.messages = response.messages || [];
        this.shouldScroll = true;
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Failed to load messages:', err);
        this.error = 'Failed to load messages';
        this.loading = false;
      },
    });
  }

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  send() {
    const text = this.newMessage.trim();
    if (!text || !this.conversationId) return;

    // Add message to UI immediately (optimistic update)
    this.messages.push({
      id: `m${Date.now()}`,
      sender_id: this.currentUserId,
      text,
      status: 'sent',
      timestamp: this.now(),
    });

    this.newMessage = '';
    this.shouldScroll = true;

    // Send to backend
    this.messagesService.sendMessage(
      this.contact.id,
      text
    ).subscribe({
      next: (response) => {
        console.log('✅ Message sent:', response);
        // Update message status to delivered
        if (this.messages.length > 0) {
          this.messages[this.messages.length - 1].status = 'delivered';
        }
      },
      error: (err) => {
        console.error('❌ Failed to send message:', err);
        // Mark message as failed - you could add a retry mechanism here
        if (this.messages.length > 0) {
          this.messages[this.messages.length - 1].status = 'sent';
        }
      },
    });
  }

  onEnter(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.send();
    }
  }

  avatarUrl(seed: string) {
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
  }

  retry() {
    this.loadMessages();
  }

  private scrollToBottom() {
    try {
      this.messageList.nativeElement.scrollTop =
        this.messageList.nativeElement.scrollHeight;
    } catch {}
  }

  private now() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
