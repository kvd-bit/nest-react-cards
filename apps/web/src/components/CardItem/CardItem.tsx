import { App, Button, Popconfirm } from 'antd';
import cn from 'classnames';

import { animate } from '@/lib/animate';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/formatDate';
import { api } from '@/store/api';
import { putCard, removeCard } from '@/store/cardsCache';
import { useAppDispatch } from '@/store/useAppDispatch';
import type { ICard } from '@/store/types';

import PencilIcon from '@/icons/pencil.svg';
import StarIcon from '@/icons/star.svg';
import TrashIcon from '@/icons/trash.svg';

import styles from './CardItem.module.css';

interface ICardItemProps {
  card: ICard;
  isEditing: boolean;
  onEdit: () => void;
}

export const CardItem = ({ card, isEditing, onEdit }: ICardItemProps) => {
  const { id, title, text, favorite, createdAt } = card;
  const dispatch = useAppDispatch();
  const { message } = App.useApp();
  const [ updateCard, { isLoading: isUpdating } ] = api.useUpdateCardMutation();
  const [ deleteCard ] = api.useDeleteCardMutation();

  const toggleFavorite = async () => {
    // a disabled button would lose the keyboard focus
    if (isUpdating) return;

    const { data, error } = await updateCard({ id, favorite: !favorite });

    if (error) return message.error(getErrorMessage(error));

    animate(() => dispatch(putCard(data, card)));
  };

  const handleDelete = async () => {
    const { error } = await deleteCard(id);

    if (error) {
      // not returned: the popup would wait until the message disappears
      message.error(getErrorMessage(error));

      return;
    }

    animate(() => dispatch(removeCard(card)));
  };

  return (
    <div
      className={styles.item}
      style={{
        // while the card is being edited its name belongs to the modal
        viewTransitionName: isEditing ? 'none' : `card-${id}`,
        // CSS Modules would rename the class
        viewTransitionClass: 'card',
      }}
    >
      <article className={styles.card}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.text}>{text}</p>
        <footer className={styles.footer}>
          <time dateTime={createdAt}>{formatDate(createdAt)}</time>
          <Button
            type="text"
            className={cn(styles.star, { [styles.favorite]: favorite })}
            icon={<StarIcon />}
            aria-label={`Favorite "${title}"`}
            aria-pressed={favorite}
            onClick={toggleFavorite}
          />
          <Button
            type="text"
            icon={<PencilIcon />}
            aria-label={`Edit "${title}"`}
            onClick={onEdit}
          />
          <Popconfirm
            title="Delete this card?"
            description="It cannot be restored."
            okText="Delete"
            okButtonProps={{ danger: true }}
            onConfirm={handleDelete}
          >
            <Button type="text" icon={<TrashIcon />} aria-label={`Delete "${title}"`} />
          </Popconfirm>
        </footer>
      </article>
    </div>
  );
};
