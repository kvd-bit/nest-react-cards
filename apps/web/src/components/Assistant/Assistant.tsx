'use client';

import { Alert, Drawer, FloatButton, Input, type InputRef, Spin } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { getErrorMessage } from '@/lib/errors';
import { api } from '@/store/api';

import ChatIcon from '@/icons/chat.svg';

import styles from './Assistant.module.css';

interface IExchange {
  question: string;
  answer?: string;
  error?: string;
}

export const Assistant = () => {
  const [ isOpen, setOpen ] = useState(false);
  const [ text, setText ] = useState('');
  const [ exchanges, setExchanges ] = useState<IExchange[]>([]);
  const [ askAssistant, { isLoading } ] = api.useAskAssistantMutation();
  const inputRef = useRef<InputRef>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [ exchanges ]);

  const ask = async () => {
    const question = text.trim();

    // Enter works even while the button is loading
    if (!question || isLoading) return;

    setText('');
    setExchanges([ ...exchanges, { question } ]);

    const { data, error } = await askAssistant(question);

    setExchanges([
      ...exchanges,
      { question, answer: data?.answer, error: error && getErrorMessage(error) },
    ]);
  };

  return (
    <>
      <FloatButton
        type="primary"
        className={styles.button}
        icon={<ChatIcon />}
        aria-label="Ask the assistant"
        onClick={() => setOpen(true)}
      />
      <Drawer
        title="Assistant"
        open={isOpen}
        size={400}
        onClose={() => setOpen(false)}
        afterOpenChange={(isShown) => isShown && inputRef.current?.focus()}
        footer={
          <Input.Search
            ref={inputRef}
            aria-label="Question"
            placeholder="How do I find a card?"
            enterButton="Ask"
            maxLength={500}
            loading={isLoading}
            value={text}
            onChange={({ target }) => setText(target.value)}
            onSearch={ask}
          />
        }
      >
        <p className={styles.hint}>
          Ask how the site works. Every question is answered separately by Google Gemini, do not
          write personal data here.
        </p>
        <div role="log">
          {exchanges.map(({ question, answer, error }, index) => (
            <div key={index} className={styles.exchange}>
              <p className={styles.question}>{question}</p>
              {answer && <p className={styles.answer}>{answer}</p>}
              {error && <Alert type="error" title={error} />}
              {!answer && !error && <Spin size="small" />}
            </div>
          ))}
        </div>
        <div ref={endRef} />
      </Drawer>
    </>
  );
};
