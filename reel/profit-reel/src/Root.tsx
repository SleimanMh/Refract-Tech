import React from 'react';
import { Composition } from 'remotion';
import './fonts';
import { Film } from './Film';
import { END } from './lib';
export const Root: React.FC = () => <Composition id="Profit" component={Film} width={1080} height={1920} fps={30} durationInFrames={Math.round(END * 30)} />;
