import { useEffect, useEffectEvent } from 'react';

// runs the callback on a click on a link, before the next page is loaded, and on unmount
export const useLeave = (callback: () => void) => {
  const handleLeave = useEffectEvent(callback);

  useEffect(() => {
    const handleClick = ({ target }: MouseEvent) => {
      if ((target as Element).closest('a')) handleLeave();
    };

    document.addEventListener('click', handleClick);

    return () => {
      document.removeEventListener('click', handleClick);
      handleLeave();
    };
  }, []);
};
