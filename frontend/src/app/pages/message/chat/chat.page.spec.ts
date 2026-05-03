import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { of } from 'rxjs';
import { ChatPage } from './chat.page';
import { AuthService } from '../../../services/api/auth/auth.service';
import { MessagesService } from '../../../services/api/messages/messages.service';
import { MessagesSocketService } from '../../../services/realtime/messages-socket.service';

describe('ChatPage', () => {
  let component: ChatPage;
  let fixture: ComponentFixture<ChatPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChatPage],
      imports: [FormsModule, HttpClientTestingModule, IonicModule.forRoot()],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => 'conversation-1',
              },
              queryParamMap: {
                get: (key: string) => (key === 'recipientId' ? 'recipient-1' : 'Test User'),
              },
            },
          },
        },
        {
          provide: MessagesService,
          useValue: {
            getMessages: () => of({ messages: [] }),
          },
        },
        {
          provide: AuthService,
          useValue: {
            getAuthHeaders: () => ({}),
            getStoredUserRole: () => 'freelancer',
            logout: () => undefined,
          },
        },
        {
          provide: MessagesSocketService,
          useValue: {
            connect: () => undefined,
            onMessage: () => undefined,
            offMessage: () => undefined,
            onRead: () => undefined,
            offRead: () => undefined,
            onError: () => undefined,
            offError: () => undefined,
            joinConversation: () => undefined,
            markRead: () => undefined,
            sendMessage: () => undefined,
            disconnect: () => undefined,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
