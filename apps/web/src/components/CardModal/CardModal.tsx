import { App, Form, Input, type InputRef, Modal } from 'antd';
import { useEffect, useRef } from 'react';

import { animate } from '@/lib/animate';
import { getErrorMessage } from '@/lib/errors';
import { api } from '@/store/api';
import { putCard } from '@/store/cardsCache';
import { useAppDispatch } from '@/store/useAppDispatch';
import type { ICard, ICardFields } from '@/store/types';

import styles from './CardModal.module.css';

interface ICardModalProps {
  card?: ICard;
  onClose: () => void;
}

export const CardModal = ({ card, onClose }: ICardModalProps) => {
  const [ form ] = Form.useForm<ICardFields>();
  const titleRef = useRef<InputRef>(null);
  const dispatch = useAppDispatch();
  const { message } = App.useApp();
  const [ createCard, { isLoading: isCreating } ] = api.useCreateCardMutation();
  const [ updateCard, { isLoading: isUpdating } ] = api.useUpdateCardMutation();
  const isSaving = isCreating || isUpdating;

  // the modal moves the focus to its close button, autoFocus does not help
  useEffect(() => titleRef.current?.focus(), []);

  const save = async (fields: ICardFields) => {
    // Enter submits the form even while the button is loading
    if (isSaving) return;

    const { data, error } = card
      ? await updateCard({ id: card.id, ...fields })
      : await createCard(fields);

    if (error) return message.error(getErrorMessage(error));

    animate(() => {
      dispatch(putCard(data, card));
      onClose();
    });
    if (!card) message.success('Card added');
  };

  return (
    <Modal
      open
      centered
      title={card ? 'Edit card' : 'New card'}
      okText={card ? 'Save' : 'Add card'}
      confirmLoading={isSaving}
      onOk={form.submit}
      onCancel={() => animate(onClose)}
      // view transitions replace the built-in animation
      transitionName=""
      maskTransitionName=""
      style={{
        viewTransitionName: card ? `card-${card.id}` : 'new-card',
        // CSS Modules would rename the class
        viewTransitionClass: 'modal',
      }}
      classNames={{ mask: styles.mask, container: styles.container, footer: styles.footer }}
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={card ?? { title: '', text: '' }}
        onFinish={save}
      >
        <Form.Item
          name="title"
          label="Title"
          rules={[ { required: true, whitespace: true, message: 'Enter a title' } ]}
        >
          <Input ref={titleRef} maxLength={120} />
        </Form.Item>
        <Form.Item name="text" label="Text">
          <Input.TextArea
            classNames={{ count: styles.count }}
            maxLength={2000}
            showCount
            autoSize={{ minRows: 5, maxRows: 14 }}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
