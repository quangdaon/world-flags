<script lang="ts">
	import { fade } from 'svelte/transition';
	import FinalScoreScreen from '#lib/components/game/FinalScoreScreen.svelte';
	import GetReadyScreen from '#lib/components/game/GetReadyScreen.svelte';
	import LandingScreen from '#lib/components/game/LandingScreen.svelte';
	import MemorizeScreen from '#lib/components/game/MemorizeScreen.svelte';
	import RoundResultsScreen from '#lib/components/game/RoundResultsScreen.svelte';
	import SelectionScreen from '#lib/components/game/SelectionScreen.svelte';
	import { Difficulties, GameRules, type Difficulty } from '#lib/game/config.js';
	import { GameSession } from '#lib/game/session.svelte.js';

	const session = new GameSession();

	$effect(() => () => session.dispose());
</script>

<svelte:head>
	<title>World Flags</title>
</svelte:head>

{#key `${session.phase}-${session.roundNumber}`}
	<div in:fade={{ duration: 180 }}>
		{#if session.phase === 'landing'}
			<LandingScreen
				starting={session.loading}
				onStart={(difficulty: Difficulty) => session.startGame(difficulty)}
			/>
		{:else if session.phase === 'memorize' && session.memorizeFlag}
			<MemorizeScreen
				code={session.memorizeFlag}
				roundNumber={session.roundNumber}
				rounds={GameRules.roundsPerGame}
			/>
		{:else if session.phase === 'ready'}
			<GetReadyScreen secondsLeft={session.readySecondsLeft} />
		{:else if session.phase === 'select' && session.round}
			<SelectionScreen
				grid={session.round.grid}
				columns={GameRules.grid.columns}
				rows={GameRules.grid.rows}
				selected={session.selected}
				picks={GameRules.selection.picks}
				remainingMs={session.selectionRemainingMs}
				onToggle={(code: string) => session.toggle(code)}
				onSubmit={() => session.submit()}
			/>
		{:else if session.phase === 'roundResults' && session.lastPlayed}
			<RoundResultsScreen
				round={session.lastPlayed.round}
				score={session.lastPlayed.score}
				rules={GameRules}
				roundNumber={session.roundNumber}
				totalPoints={session.totalPoints}
				isLastRound={session.isLastRound}
				onContinue={() => (session.isLastRound ? session.showFinal() : session.nextRound())}
				onQuit={() => session.quit()}
			/>
		{:else if session.phase === 'final'}
			<FinalScoreScreen
				played={session.played}
				totalPoints={session.totalPoints}
				difficultyLabel={Difficulties[session.difficulty].label}
				onPlayAgain={() => session.startGame(session.difficulty)}
				onChangeDifficulty={() => session.quit()}
			/>
		{/if}
	</div>
{/key}
