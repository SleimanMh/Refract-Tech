import React from 'react';
import { Composition } from 'remotion';
import { Floor31 } from './Floor31';
import { T } from './lib';

export const RemotionRoot: React.FC = () => (
  <Composition id="Floor31" component={Floor31} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(T.duration * 30)} />
);
