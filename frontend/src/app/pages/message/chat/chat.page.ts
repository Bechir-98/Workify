import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

export interface Message {
  id: string;
  text: string;
  mine: boolean;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
}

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

  // Mock contacts — in a real app this would come from a service
  private contacts: Contact[] = [
    { id: '1', name: 'Alex Morgan',        avatarSeed: 'Alex',   role: 'Logo Designer',      isOnline: true  },
    { id: '2', name: 'Sarah Chen',         avatarSeed: 'Sarah',  role: 'Full-Stack Dev',     isOnline: true  },
    { id: '3', name: 'FreelanceHub Admin', avatarIcon: 'shield-checkmark-outline', avatarBg: 'icon-blue', role: 'Support', isOnline: true },
    { id: '4', name: 'Mark Wilson',        avatarSeed: 'Wilson', role: 'UI/UX Designer',     isOnline: false },
    { id: '5', name: 'Digital Store',      avatarIcon: 'bag-handle-outline', avatarBg: 'icon-amber', role: 'Marketplace', isOnline: false },
  ];

  // Mock messages per contact
  private mockMessages: Record<string, Message[]> = {
    '1': [
      { id: 'm1', text: 'Hey! Hope you had a great weekend.', mine: false, timestamp: '9:00 AM', status: 'read' },
      { id: 'm2', text: 'It was great thanks! Ready to review the logo drafts?', mine: true, timestamp: '9:02 AM', status: 'read' },
      { id: 'm3', text: 'Yes! Just sent the first draft of the logo project. Check it out and let me know what you think.', mine: false, timestamp: '9:05 AM', status: 'read' },
      { id: 'm4', text: 'Love the direction! Can we try a darker shade for the icon?', mine: true, timestamp: '9:10 AM', status: 'read' },
      { id: 'm5', text: 'Absolutely, I\'ll update it and send a new version shortly.', mine: false, timestamp: '9:12 AM', status: 'read' },
    ],
    '2': [
      { id: 'm1', text: 'The API is fully integrated and tested.', mine: false, timestamp: '8:30 AM', status: 'read' },
      { id: 'm2', text: 'Amazing work Sarah! Any issues with the auth flow?', mine: true, timestamp: '8:35 AM', status: 'read' },
      { id: 'm3', text: 'The source code works perfectly! Thanks Sarah.', mine: false, timestamp: '1h ago', status: 'read' },
    ],
    '3': [
      { id: 'm1', text: 'Your service \'Logo Design\' has been approved and is now live.', mine: false, timestamp: '3h ago', status: 'read' },
      { id: 'm2', text: 'Great, thank you for the quick review!', mine: true, timestamp: '3h ago', status: 'read' },
    ],
    '4': [
      { id: 'm1', text: 'Can we jump on a quick call to discuss the project scope?', mine: false, timestamp: 'Yesterday', status: 'read' },
      { id: 'm2', text: 'Sure, I\'m free tomorrow afternoon.', mine: true, timestamp: 'Yesterday', status: 'read' },
    ],
    '5': [
      { id: 'm1', text: 'New purchase: Python AI Starter Kit v2.1', mine: false, timestamp: '2 days ago', status: 'read' },
    ],
  };

  contact!: Contact;
  messages: Message[] = [];

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') || '1';
    this.contact = this.contacts.find(c => c.id === id) || this.contacts[0];
    this.messages = this.mockMessages[id] || [];
    this.shouldScroll = true;
  }

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  send() {
    const text = this.newMessage.trim();
    if (!text) return;

    this.messages.push({
      id: `m${Date.now()}`,
      text,
      mine: true,
      timestamp: this.now(),
      status: 'sent',
    });

    this.newMessage = '';
    this.shouldScroll = true;

    // Simulate reply
    setTimeout(() => {
      this.messages.push({
        id: `m${Date.now()}`,
        text: this.randomReply(),
        mine: false,
        timestamp: this.now(),
        status: 'read',
      });
      this.shouldScroll = true;
    }, 1500 + Math.random() * 1500);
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

  private scrollToBottom() {
    try {
      this.messageList.nativeElement.scrollTop =
        this.messageList.nativeElement.scrollHeight;
    } catch {}
  }

  private now() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  private randomReply() {
    const replies = [
      'Got it, thanks!',
      'Sounds good to me.',
      'I\'ll look into that right away.',
      'Perfect, let me get back to you on this.',
      'Great, I appreciate the update!',
      'On it! Give me a moment.',
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  }
}
