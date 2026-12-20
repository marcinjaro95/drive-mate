import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';
import { ConfirmModalComponent, ConfirmModalService } from './confirm-modal';

function setup(onConfirm: () => Promise<void>) {
  const dismiss = vi.fn().mockResolvedValue(true);
  TestBed.configureTestingModule({
    providers: [{ provide: ModalController, useValue: { dismiss } }],
  });
  const fixture = TestBed.createComponent(ConfirmModalComponent);
  fixture.componentInstance.data = {
    title: 'Delete 2020 Toyota Yaris',
    message: 'This cannot be undone.',
    onConfirm,
  };
  fixture.detectChanges();
  return { fixture, component: fixture.componentInstance, dismiss };
}

describe('ConfirmModalComponent', () => {
  it('shows title and message with the default "Delete" label', () => {
    const { fixture } = setup(() => Promise.resolve());
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h2')?.textContent).toBe('Delete 2020 Toyota Yaris');
    expect(el.querySelector('#confirm-modal-message')?.textContent).toBe('This cannot be undone.');
    expect(el.textContent).toContain('Delete');
  });

  it('runs onConfirm and dismisses the modal on success', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const { component, dismiss } = setup(onConfirm);
    await component.confirm();
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(dismiss).toHaveBeenCalledWith(null, 'confirm');
    expect(component.isDeleting()).toBe(false);
  });

  it('keeps the modal open and shows the error when onConfirm fails', async () => {
    const { fixture, component, dismiss } = setup(() => Promise.reject(new Error('Network down')));
    await component.confirm();
    fixture.detectChanges();
    expect(dismiss).not.toHaveBeenCalled();
    expect(component.isDeleting()).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toBe('Network down');
  });

  it('cancel dismisses without running onConfirm', async () => {
    const onConfirm = vi.fn();
    const { component, dismiss } = setup(onConfirm);
    await component.cancel();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(dismiss).toHaveBeenCalledWith(null, 'cancel');
  });
});

describe('ConfirmModalService', () => {
  it('creates a modal with the data, presents it and resolves after dismissal', async () => {
    const present = vi.fn().mockResolvedValue(undefined);
    const onDidDismiss = vi.fn().mockResolvedValue({ role: 'cancel' });
    const create = vi.fn().mockResolvedValue({ present, onDidDismiss });
    TestBed.configureTestingModule({
      providers: [{ provide: ModalController, useValue: { create } }],
    });

    const data = { title: 'T', message: 'M', onConfirm: () => Promise.resolve() };
    await TestBed.inject(ConfirmModalService).open(data);

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        component: ConfirmModalComponent,
        componentProps: { data },
        cssClass: 'dm-confirm-modal',
      }),
    );
    expect(present).toHaveBeenCalledOnce();
    expect(onDidDismiss).toHaveBeenCalledOnce();
  });
});
