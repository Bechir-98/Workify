import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { ChatPage } from './chat.page';
import { MessagesService } from '../../../services/api/messages/messages.service';
import { MessagesSocketService } from '../../../services/realtime/messages-socket.service';

describe('ChatPage', () => {
  let component: ChatPage;
  let fixture: ComponentFixture<ChatPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatPage],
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
    });

    fixture = TestBed.createComponent(ChatPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
