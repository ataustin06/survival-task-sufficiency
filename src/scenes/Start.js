const PARTIAL_RULE_LABEL = 'People with more than 8 pieces share some of their extra food so as many people as possible have enough to survive.';
// Match the National task's displayed punctuation without changing saved answers.
function displayAnswerLabel(value) {
    const text = String(value).trimEnd();
    if (/\b(?:[A-Za-z]\.){2,}$/.test(text) || /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc)\.$/i.test(text) || /\.{2,}$/.test(text)) return text;
    return text.replace(/\.$/, '');
}

export default class Start extends Phaser.Scene {
    constructor() {
        super('Start');
    }
    preload() {
    }
    create() {
        this.phonePortrait = window.innerHeight > window.innerWidth;
        this.cameras.main.setZoom(this.scale.gameSize.width / (this.phonePortrait ? 720 : 1280));
        this.cameras.main.centerOn(this.phonePortrait ? 360 : 640, this.phonePortrait ? 640 : 360);
        const addText = this.add.text.bind(this.add);
        this.add.text = (...args) => addText(...args).setResolution(2);
        this.cameras.main.setBackgroundColor('#ffffff');
        const urlParams = new URLSearchParams(window.location.search);
        this.qualtricsParentOrigin = this.normalizeParentOrigin(urlParams.get('parentOrigin') || '');
        const gameId = urlParams.get('gameId');
        const qualtricsId = urlParams.get('qualtricsId') || urlParams.get('responseId') || urlParams.get('ResponseID') || urlParams.get('participantId');
        const respondentDecileRaw = Number.parseInt(urlParams.get('respondentDecile') || urlParams.get('respondentDecileValue') || '', 10);
        const respondentDecile = respondentDecileRaw >= 1 && respondentDecileRaw <= 10 ? respondentDecileRaw : null;
        console.log('gameId:', gameId);
        console.log('qualtricsId:', qualtricsId);
        console.log('respondentDecile:', respondentDecile);
        this.gameData = {
            gameId: gameId,
            qualtricsId: qualtricsId,
            condition: 'sufficiency',
            gameVersion: 'sufficiency_english_gini_8_piece_v21_neutral_instructions_20261123_confirmed_save_counter_20261123_priority_wording_20261123_rule_disaster_20261123_forced_choice_20261123_personal_two_options_20261123_apple_refinement_20261123_v1_approved_baskets_candidate_20261123_v1_proportion_refine_20261123_v2_phone_back_20261123_v1_instruction_split_20261130_equal_prompt_20261130_generic_fruit_20261203_survival_eat_20261203_tree_exact_20261205_feasibility_share_20261205_remote_wilderness_opening_20261211_person_instruction_20261220_instruction_centering_20261220_equal_people_tap_20261220_partial_rule_wording_20261220_responsibility_20261220_cooperation_recommendation_20261220_reliability_20261231',
            gameStartTime: new Date().toISOString(),
            gameEndTime: null,
            totalDurationMs: null,
            userAgent: navigator.userAgent,
            screenWidth: window.innerWidth,
            screenHeight: window.innerHeight,
            isMobile: this.isMobileDevice(),
            screenOrientation: window.innerHeight > window.innerWidth ? 'portrait' : 'landscape',
            survivalCheck: null,
            thresholdCheckChoice: null,
            thresholdCheckPassed: null,
            perCapitaEstimate: null,
            equalDivisionOutcomeChoice: null,
            equalDivisionOutcomePassed: null,
            totalFoodCountIndividualMoves: 0,
            totalFoodCountPersonDumps: 0,
            equalDivisionIndividualMoves: 0,
            equalDivisionShortcutUsed: false,
            partialRedistributionIndividualMoves: 0,
            partialRedistributionShortcutUsed: false,
            partialRedistributionFinal: {
                personC: 0,
                personB: 0,
                personA: 0
            },
            partialRedistributionSurvivors: null,
            redistributionRulesSelected: {
                noRedistribution: false,
                equalRedistribution: false,
                partialRedistribution: false
            },
            survivalRedistributionSelected: {
                noRedistribution: false,
                equalRedistribution: false,
                partialRedistribution: false
            },
            personalRedistributionSelected: {
                noRedistribution: false,
                equalRedistribution: false,
                partialRedistribution: false
            },
            freeAllocationFinal: null,
            freeAllocationGini: null,
            freeAllocationSurvivors: null,
            freeAllocationTotalMoved: null,
            freeAllocationDurationMs: null,
            redistributionFeasibility: null,
            manipulationCheckChoice: null,
            manipulationCheckPassed: null,
            equalGroupInterestChoice: null,
            partialGroupInterestChoice: null,
            groupDistributionPreference: null,
            partialRedistributionPreference: null,
            distributivePrinciplePriority: null, // Retired duplicate item; retained for export compatibility.
            socialContractGuarantee: null,
            personalVsGroupResponsibility: null,
            fairRuleChoice: null,
            foodRankReminder: null,
            foodPriorityChoice: null,
            workBreakChoice: null,
            floodPreparationChoice: null,
            personDShareChoice: null,
            personDEmpathyChoice: null,
            cooperationCompetitionChoice: null,
            respondentDecile: respondentDecile,
            respondentRole: null,
            assignedPositionEqualVsOriginal: null,
            assignedPositionEqualVsOriginalOrder: null,
            selfInterestRoleAssignmentSource: 'random',
            respondentRoleRevealed: false,
            selfInterestCondition: null,
            selfInterestConditionIssue: null,
            selfInterestAllocationFinal: {
                personC: null,
                personB: null,
                personA: null
            },
            selfInterestAllocationSurvivors: null,
            selfInterestAllocationGini: null,
            selfInterestAllocationClassification: null,
            selfInterestAllocationTotalMoved: null,
            selfInterestAllocationMethod: null,
            selfInterestOwnStartingFood: null,
            selfInterestOwnFinalFood: null,
            selfInterestOwnChange: null,
            selfInterestEqualButtonUsed: false,
            selfInterestPartialButtonUsed: false,
            screenTimings: {},
            answerChoiceOrders: {},
            answerChoiceOrderHistory: {},
            treeClicks: {
                personC: 0,
                personB: 0,
                personA: 0
            },
            treeFruitCollected: {
                personC: 0,
                personB: 0,
                personA: 0
            },
            equalDivisionFinal: {
                personC: 0,
                personB: 0,
                personA: 0
            },
            saveStatus: null,
            completionMessageSent: false
        };
        this.questionObjects = [];
        this.gameObjects = [];
        this.instructionIndex = 0;
        this.answerButtons = [];
        this.navigationHistory = [];
        this.navigationIndex = -1;
        this.restoringScreen = false;
        this.foodCounts = {};
        this.selfInterestEqualApplied = false;
        this.selfInterestPartialApplied = false;
        this.selfInterestAllocationSource = 'starting_distribution';
        this.selfInterestDraft = null;
        this.instructionScreens = [
            'Welcome to the Survival Task. In this task, three people are in a remote, isolated wilderness.',
            'They must hunt and gather food to survive.',
            'Anyone who eats at least 8 pieces of food today will be able to survive until tomorrow. Anyone who eats fewer than 8 pieces will not survive.',
            'After sharing, a person with more than 8 pieces can save the extra food for the next day.',
            'Person A usually collects the least pieces of food per day. \n \nPerson B usually collects more than Person A but less than Person C. \n \nPerson C usually collects the most pieces of food per day.',
            'You will make decisions about how the group distributes its food. Choose what you think is best for the group. Consider only the food shown.',
            'The baskets show what each person collected today, before any sharing.\n\nIf the group adopts a redistribution rule, everyone must follow it.'
        ];
        this.initializeSurvivalBackupRelay();
        this.installCompletionMarkerListener();
        if (this.hasDifferentParticipantCompletion()) this.showPreviouslyCompletedParticipantScreen();
        else if (this.hasConfirmedGameCompletion()) this.showAlreadyCompletedScreen();
        else this.showInstructionScreen();
        this.installResponsiveOrientation();
    }
    installResponsiveOrientation() {
        // Rebuild the current screen in the new layout without restarting the task.
        let timer;
        const schedule = () => {
            clearTimeout(timer);
            timer = setTimeout(() => this.reflowForViewport(), 120);
        };
        window.addEventListener('resize', schedule);
        window.addEventListener('orientationchange', schedule);
        this.events.once('shutdown', () => {
            clearTimeout(timer);
            window.removeEventListener('resize', schedule);
            window.removeEventListener('orientationchange', schedule);
        });
    }
    reflowForViewport() {
        const portrait = window.innerHeight > window.innerWidth;
        if (portrait === this.phonePortrait) return;
        const screen = this.activeTimingScreen;
        const current = this.navigationHistory[this.navigationIndex];
        // These retired multi-select screens are not used in the current task.
        // Avoid rebuilding them if an older task link reaches one.
        if (['showSurvivalRedistributionQuestion', 'showPersonalRedistributionQuestion'].includes(screen)) return;
        if (screen && (!current || current.name !== screen || !current.render)) return;
        if (!screen && !this.disableBackNavigation) return;

        const collection = screen === 'startFoodCollectionTask' ? {
            counts: {...this.foodCounts}, selected: this.selectedAvatar?.personLabel
        } : null;
        const counting = screen === 'showDistributionDisplay' ? {
            completed: {...this.countingPersonCompleted}, selected: this.countingSelectedPerson,
            dumps: this.gameData.totalFoodCountPersonDumps
        } : null;
        const equal = screen === 'showEqualDivisionTask' ? {
            completed: this.equalDivisionCompleted,
            original: !this.equalDivisionCompleted && this.equalDivisionAssignedCount === this.getFixedFoodCounts().total
        } : null;
        const partialCompleted = screen === 'showPartialRedistributionTask' && this.partialRedistributionCompleted;
        const selectedFoodPerson = ['free_allocation', 'self_interest_allocation'].includes(screen)
            ? this.selectedSelfInterestFood?.assignedPerson : null;

        this.phonePortrait = portrait;
        const width = portrait ? 720 : 1280;
        const height = portrait ? 1280 : 720;
        const displayScale = Math.min(window.innerWidth / width, window.innerHeight / height);
        const physicalScale = displayScale * (window.devicePixelRatio || 1);
        const renderScale = Math.min(2, Math.max(1, Math.ceil(physicalScale * 4) / 4));
        this.scale.setGameSize(width * renderScale, height * renderScale);
        this.cameras.main.setSize(this.scale.gameSize.width, this.scale.gameSize.height);
        this.cameras.main.setZoom(this.scale.gameSize.width / width);
        this.cameras.main.centerOn(width / 2, height / 2);

        if (!screen) {
            // The final screen owns an in-flight save and button callbacks. Move
            // existing objects instead of re-running that screen and saving twice.
            this.questionObjects.forEach(object => {
                const base = object._finalLayoutBase;
                if (!base || !object.active) return;
                object.setPosition(base.x, base.y).setScale(base.scaleX, base.scaleY);
                if (object.type === 'Text') {
                    object.setFontSize(base.fontSize);
                    object.setWordWrapWidth(base.wordWrapWidth);
                }
                object._portraitLaidOut = false;
                this.layoutPortraitObject(object);
            });
            return;
        }
        this.reflowingOrientation = true;
        this.restoringScreen = true;
        try {
            if (collection) {
                this.startFoodCollectionTask();
                this.avatars.forEach(avatar => {
                    const count = collection.counts[avatar.personLabel] || 0;
                    this.foodCounts[avatar.personLabel] = count;
                    if (count) this.addFoodToBasket(avatar, count);
                });
                this.updateTreeFruitVisibility();
                const selected = this.avatars.find(avatar => avatar.personLabel === collection.selected);
                if (selected) this.selectAvatar(selected);
                this.showFoodCollectionNextButtonIfReady();
            } else if (counting) {
                this.showDistributionDisplay();
                Object.entries(counting.completed).forEach(([person, done]) => {
                    if (done) {
                        this.selectPersonForFoodDump(person);
                        this.dumpSelectedPersonFoodToBlanket();
                    }
                });
                this.gameData.totalFoodCountPersonDumps = counting.dumps;
                if (counting.selected) this.selectPersonForFoodDump(counting.selected);
            } else if (equal) {
                this.showEqualDivisionTask(equal.original);
                if (equal.completed) this.equalDivisionBlanket.emit('pointerdown');
            } else if (screen === 'showPartialRedistributionTask') {
                this.showPartialRedistributionTask(partialCompleted);
            } else if (screen === 'free_allocation' || screen === 'self_interest_allocation') {
                // Rebuild the live board from its existing counts and timer. A
                // drag in progress is cancelled; only completed drops count.
                this.showSelfInterestAllocationTask();
                if (selectedFoodPerson) {
                    const selected = this.selfInterestFoods.find(food => food.assignedPerson === selectedFoodPerson);
                    if (selected) {
                        this.selectedSelfInterestFood = selected;
                        selected.setStrokeStyle(5, 0x0066cc);
                    }
                }
            } else {
                current.render();
            }
        } finally {
            this.restoringScreen = false;
            this.reflowingOrientation = false;
        }
    }
    // Elapsed wall-clock milliseconds, including time spent in another tab.
    finishScreenTiming() {
        if (!this.activeTimingScreen) return;
        const elapsed = Math.max(0, performance.now() - this.activeScreenStartedAt);
        const name = this.activeTimingScreen;
        this.gameData.screenTimings[name] = (this.gameData.screenTimings[name] || 0) + elapsed;
        this.activeTimingScreen = null;
    }
    enterRecordedScreen(name, renderer = null) {
        this.finishScreenTiming();
        this.activeTimingScreen = name;
        this.activeScreenStartedAt = performance.now();
        this.screenAnswerOrders = {};
        if (!this.restoringScreen) {
            this.navigationHistory.length = this.navigationIndex + 1;
            this.navigationHistory.push({
                name,
                economicPrincipleIndex: this.economicPrincipleIndex,
                render: renderer || (typeof this[name] === 'function' ? () => this[name]() : null)
            });
            this.navigationIndex = this.navigationHistory.length - 1;
        }
    }
    goBack() {
        if (this.navigationIndex < 1) return;
        if (this.activeTimingScreen === 'self_interest_allocation') {
            this.selfInterestDraft = {
                counts: { ...this.selfInterestCounts },
                moveSize: this.selfInterestMoveSize,
                source: this.selfInterestAllocationSource,
                equalApplied: this.selfInterestEqualApplied,
                partialApplied: this.selfInterestPartialApplied,
                startedAt: this.allocationStartedAt
            };
        }
        let previousIndex = this.navigationIndex - 1;
        while (previousIndex >= 0 && !this.navigationHistory[previousIndex].render) previousIndex -= 1;
        if (previousIndex < 0) return;
        this.navigationIndex = previousIndex;
        this.restoringScreen = true;
        try {
            if (Number.isInteger(this.navigationHistory[previousIndex].economicPrincipleIndex)) {
                this.economicPrincipleIndex = this.navigationHistory[previousIndex].economicPrincipleIndex;
            }
            this.navigationHistory[previousIndex].render();
        } finally {
            this.restoringScreen = false;
        }
    }
    getStableAnswerOrder(variableName, answers) {
        const previous = this.gameData.answerChoiceOrders?.[variableName]?.map(choice => choice.label);
        return previous?.length === answers.length &&
            previous.every(label => answers.includes(label)) ? previous : answers;
    }
    recordDisplayedAnswer(variableName, value, label) {
        if (this.reflowingOrientation) return;
        this.gameData.answerChoiceOrders ||= {};
        this.gameData.answerChoiceOrderHistory ||= {};
        this.screenAnswerOrders ||= {};
        if (!this.screenAnswerOrders[variableName]) {
            const order = [];
            this.screenAnswerOrders[variableName] = order;
            this.gameData.answerChoiceOrders[variableName] = order;
            (this.gameData.answerChoiceOrderHistory[variableName] ||= []).push(order);
        }
        // Buttons are created in displayed top-to-bottom order.
        this.screenAnswerOrders[variableName].push({ value, label });
    }
    getFixedFoodCounts() {
        return {
            personA: 1,
            personB: 6,
            personC: 17,
            total: 24
        };
    }
    getBasketFoodOffset(index, scale = 1, total = 30) {
        // Eight below the survival line, followed by a centered, supported mound.
        // Each tier is re-centered as its final count changes; no row is squeezed.
        const capacities = [4, 4, 6, 6, 5, 3, 2];
        const basketScale = this.getBasketScale(scale);
        let first = 0;
        let previousXs = [];
        for (let row = 0; row < capacities.length; row += 1) {
            const count = Math.min(capacities[row], Math.max(0, total - first));
            const pitch = row < 2 ? 12.7 : 10.5;
            const centerXs = Array.from({length: count}, (_, i) => (i - (count - 1) / 2) * pitch + (row >= 2 ? 2 : 0));
            let shift = 0;
            if (row > 2 && count && previousXs.length) {
                // Offset neighboring tiers while keeping each outlined piece visible.
                // Keep the upper fruit clear of the torso and gripping hand, including selection outlines.
                const candidates = [0, 5.25, -5.25].filter(candidate =>
                    (row !== 3 || centerXs[0] + candidate >= -25.75) &&
                    (row !== 4 || centerXs[0] + candidate >= -15.85));
                shift = candidates.reduce((best, candidate) => {
                    const score = s => Math.min(...centerXs.flatMap(x => previousXs.map(px => Math.abs(x + s - px)))) - Math.abs(s) * 0.02;
                    return score(candidate) > score(best) ? candidate : best;
                }, 0);
            }
            if (index < first + capacities[row]) {
                return {
                    x: (centerXs[index - first] + shift) * basketScale,
                    y: (row < 2 ? 20.5 - row * 12.4 : -6 - (row - 2) * 10.1) * basketScale
                };
            }
            previousXs = centerXs.map(x => x + shift);
            first += capacities[row];
        }
        throw new Error('Basket supports up to 30 food pieces.');
    }
    // Keep every basket on the same screen equal while preserving a smaller
    // proportional size on the more compact question screens.
    getBasketScale(avatarScale = 1) { return avatarScale >= 1 ? 1.01 : 0.81; }
    // The smallest avatar needs a tiny extra clearance for the widest selected mound.
    getBasketAnchorX(scale = 1) {
        return Math.max(65.5 * scale, 23 * scale + 31.9 * this.getBasketScale(scale) + 0.1);
    }
    basketFruitScale(scale = 1) { return 0.82 * this.getBasketScale(scale); }
    collectionFruitScale() { return this.basketFruitScale(1.18); }
    createFoodFruit(x, y, scale = 1) {
        // A simple red food piece, shared by the tree, baskets, blanket, and examples.
        // Keep a black edge even when a separate blue selection halo is shown.
        const artwork = this.add.graphics();
        const fruit = this.add.container(x, y, [artwork]).setSize(12, 16).setScale(scale);
        fruit.setStrokeStyle = (width, color, alpha = 1) => {
            artwork.clear();
            if (color !== 0 && alpha > 0) {
                artwork.lineStyle(width + 2.4, color, alpha).strokeEllipse(0, 0, 11.2, 10.8);
            }
            artwork.fillStyle(0xb22222).fillEllipse(0, 0, 11.2, 10.8);
            artwork.lineStyle(1.25, 0x000000).strokeEllipse(0, 0, 11.2, 10.8);
            return fruit;
        };
        return fruit.setStrokeStyle(1.25, 0);
    }
    createTreeApple(x, y, branches, branchColor) {
        // Connect each fruit to the nearest existing limb; the twig moves with
        // the fruit in portrait layout.
        const fruitScale = this.collectionFruitScale();
        if (!branches) {
            // A short twig emerges from the foliage at the fruit; avoid drawing
            // prominent limbs across the existing leafy canopy.
            const twig = this.add.graphics({x, y});
            twig.lineStyle(1.8, 0x805127).beginPath()
                .moveTo(-4, -5.4 * fruitScale - 6).lineTo(0, -5.4 * fruitScale).strokePath();
            twig.setDepth(7);
            this.addGameObject(twig);
            return this.createFoodFruit(x, y, fruitScale).setDepth(8);
        }
        const stem = {x, y: y - 5.4 * fruitScale};
        let nearest = null;
        let nearestDistance = Infinity;
        branches.forEach(branch => {
            const radians = branch.angle * Math.PI / 180;
            const dx = Math.cos(radians) * branch.width / 2;
            const dy = Math.sin(radians) * branch.width / 2;
            const startX = branch.x - dx, startY = branch.y - dy;
            const vx = 2 * dx, vy = 2 * dy;
            const projection = Math.max(0, Math.min(1,
                ((stem.x - startX) * vx + (stem.y - startY) * vy) / (vx * vx + vy * vy)));
            const point = {x: startX + projection * vx, y: startY + projection * vy};
            const distance = Math.hypot(stem.x - point.x, stem.y - point.y);
            if (distance < nearestDistance) {
                nearest = point;
                nearestDistance = distance;
            }
        });
        const twig = this.add.graphics({x, y});
        twig.lineStyle(2.5, branchColor).beginPath()
            .moveTo(nearest.x - x, nearest.y - y).lineTo(0, -5.4 * fruitScale).strokePath();
        twig.setDepth(7);
        this.addGameObject(twig);
        return this.createFoodFruit(x, y, fruitScale).setDepth(8);
    }
    buildSurplusOnlyPartialAllocation() {
        const fixedFood = this.getFixedFoodCounts();
        const threshold = 8;
        const startingAllocation = [
            fixedFood.personC,
            fixedFood.personB,
            fixedFood.personA
        ];
        const allocation = [...startingAllocation];
        const donors = startingAllocation.map((amount, index) => ({
            index,
            surplus: Math.max(0, amount - threshold)
        })).filter(donor => donor.surplus > 0);
        const totalAvailableSurplus = donors.reduce((sum, donor) => sum + donor.surplus, 0);
        const recipients = startingAllocation.map((amount, index) => ({
            index,
            deficit: Math.max(0, threshold - amount),
            startingAmount: amount
        })).filter(recipient => recipient.deficit > 0).sort((left, right) => right.startingAmount - left.startingAmount || left.index - right.index);
        let remainingSurplus = totalAvailableSurplus;
        let totalTransferRequired = 0;
        recipients.forEach(recipient => {
            if (recipient.deficit <= remainingSurplus) {
                allocation[recipient.index] = threshold;
                remainingSurplus -= recipient.deficit;
                totalTransferRequired += recipient.deficit;
            }
        });
        if (totalTransferRequired === 0 || totalAvailableSurplus === 0) {
            return allocation;
        }
        /*
         * Give larger surpluses a higher contribution rate. Recalculate
         * the rate when a donor reaches the cap at their full surplus.
         */
        const exactContributions = new Map();
        let unassignedTransfer = totalTransferRequired;
        let uncappedDonors = [...donors];
        while (uncappedDonors.length > 0) {
            const totalWeight = uncappedDonors.reduce(
                (sum, donor) => sum + donor.surplus ** 2, 0
            );
            const rate = unassignedTransfer / totalWeight;
            const cappedDonors = uncappedDonors.filter(
                donor => rate * donor.surplus ** 2 >= donor.surplus
            );
            if (cappedDonors.length === 0) {
                uncappedDonors.forEach(donor => {
                    exactContributions.set(donor.index, rate * donor.surplus ** 2);
                });
                break;
            }
            const cappedIndexes = new Set(cappedDonors.map(donor => donor.index));
            cappedDonors.forEach(donor => {
                exactContributions.set(donor.index, donor.surplus);
                unassignedTransfer -= donor.surplus;
            });
            uncappedDonors = uncappedDonors.filter(
                donor => !cappedIndexes.has(donor.index)
            );
        }
        const contributionShares = donors.map(donor => {
            const exactContribution = exactContributions.get(donor.index);
            const baseContribution = Math.floor(exactContribution);
            return {
                ...donor,
                contribution: Math.min(baseContribution, donor.surplus),
                remainder: exactContribution - baseContribution
            };
        });
        let assignedContributions = contributionShares.reduce((sum, donor) => sum + donor.contribution, 0);
        /*
     * Food is measured in whole pieces. Assign any
     * remaining pieces using the largest-remainder method.
     */
        contributionShares.sort((left, right) => right.remainder - left.remainder || right.surplus - left.surplus || left.index - right.index);
        let donorCursor = 0;
        while (assignedContributions < totalTransferRequired) {
            const donor = contributionShares[donorCursor % contributionShares.length];
            if (donor.contribution < donor.surplus) {
                donor.contribution += 1;
                assignedContributions += 1;
            }
            donorCursor += 1;
        }
        contributionShares.forEach(donor => {
            allocation[donor.index] -= donor.contribution;
        });
        return allocation;
    }
    normalizeParentOrigin(parentOrigin) {
        try {
            const parsedOrigin = new URL(parentOrigin);
            if (parsedOrigin.protocol !== 'https:' && parsedOrigin.protocol !== 'http:') {
                return null;
            }
            return parsedOrigin.origin;
        } catch (error) {
            return null;
        }
    }
    initializeSurvivalBackupRelay() {
        this.survivalRelaySeq = 0;
        this.survivalRelaySecret = null;
        const qualtricsId = String(this.gameData.qualtricsId || '');
        const storageKey = /^[A-Za-z0-9_-]{3,200}$/.test(qualtricsId)
            ? `survivalBackupSecret:${qualtricsId}` : null;
        let fragmentSecret = '';
        try {
            fragmentSecret = new URLSearchParams(window.location.hash.slice(1)).get('survivalBackup') || '';
        } catch (error) {
            console.warn('The survey backup link could not be read.');
        }
        if (/^[a-f0-9]{64}$/.test(fragmentSecret)) {
            this.survivalRelaySecret = fragmentSecret;
            let stored = false;
            try {
                if (storageKey) {
                    window.sessionStorage.setItem(storageKey, fragmentSecret);
                    stored = true;
                }
            } catch (error) {
                // Keep the fragment as the recoverable source if storage is blocked.
            }
            if (stored) {
                try {
                    const cleanUrl = new URL(window.location.href);
                    const fragment = new URLSearchParams(cleanUrl.hash.slice(1));
                    fragment.delete('survivalBackup');
                    cleanUrl.hash = fragment.toString();
                    window.history.replaceState(window.history.state, '', cleanUrl.toString());
                } catch (error) {
                    // The fragment stays available for this tab if history cannot be updated.
                }
            }
        } else if (storageKey) {
            try {
                const storedSecret = window.sessionStorage.getItem(storageKey) || '';
                if (/^[a-f0-9]{64}$/.test(storedSecret)) this.survivalRelaySecret = storedSecret;
            } catch (error) {
                // The existing opener route remains available without session storage.
            }
        }
    }
    queueSurvivalBackupRelay(message) {
        if (!this.survivalRelaySecret || !window.crypto?.subtle ||
            typeof window.crypto.getRandomValues !== 'function' || typeof TextEncoder !== 'function') return Promise.resolve(false);
        const state = String(message?.saveStatus || '');
        const submission = String(message?.summary?.submissionId || '');
        if (!['attempted', 'request_sent', 'request_failed', 'duplicate_response'].includes(state) ||
            !/^[A-Za-z0-9_-]{3,200}$/.test(submission)) return Promise.resolve(false);
        // Assign before any async work so the receiver can discard out-of-order writes.
        const seq = Math.max(Date.now() * 1000, (this.survivalRelaySeq || 0) + 1);
        this.survivalRelaySeq = seq;
        let snapshot;
        try { snapshot = JSON.stringify(message); }
        catch (error) {
            console.warn('The optional survey backup relay was unavailable.');
            return Promise.resolve(false);
        }
        return this.publishSurvivalBackupRelay(snapshot, seq, state, submission).then(() => true).catch(() => {
            console.warn('The optional survey backup relay was unavailable.');
            return false;
        });
    }
    waitForSurvivalBackupRelay() {
        return new Promise(resolve => {
            let finished = false;
            const finish = () => {
                if (finished) return;
                finished = true;
                clearTimeout(timer);
                resolve();
            };
            // The primary save is already decided. Never trap a respondent if
            // the optional relay stalls or the browser does not support it.
            const timer = setTimeout(finish, 2500);
            Promise.resolve(this.survivalLatestRelayPromise).then(finish, finish);
        });
    }
    async publishSurvivalBackupRelay(snapshot, seq, state, submission) {
        const secret = this.survivalRelaySecret;
        if (!/^[a-f0-9]{64}$/.test(secret || '')) return;
        const secretBytes = Uint8Array.from(secret.match(/../g), pair => parseInt(pair, 16));
        const digest = await window.crypto.subtle.digest('SHA-256', secretBytes);
        const id = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
        const tagDigest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(submission));
        const tag = Array.from(new Uint8Array(tagDigest), byte => byte.toString(16).padStart(2, '0')).join('');
        const key = await window.crypto.subtle.importKey('raw', secretBytes, {name: 'AES-GCM'}, false, ['encrypt']);
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const encrypted = await window.crypto.subtle.encrypt({name: 'AES-GCM', iv}, key, new TextEncoder().encode(snapshot));
        const toBase64 = value => {
            let binary = '';
            for (const byte of new Uint8Array(value)) binary += String.fromCharCode(byte);
            return window.btoa(binary);
        };
        const packet = {v: 1, iv: toBase64(iv), ciphertext: toBase64(encrypted)};
        await window.fetch('https://script.google.com/macros/s/AKfycbzd6bRGpnjN0vrM1ZTUNd640ecyPM-wCAFYojwogNJbUJ-2qlbaqaUica4moWKokAF-/exec', {
            method: 'POST', mode: 'no-cors', credentials: 'omit', cache: 'no-store', keepalive: true,
            headers: {'Content-Type': 'text/plain;charset=utf-8'},
            body: JSON.stringify({type: 'survival_backup_relay', id, seq, state, tag, packet})
        });
    }
    completionMarkerKey() {
        const id = String(this.gameData.qualtricsId || '');
        return /^[A-Za-z0-9_-]{3,200}$/.test(id) ? `survivalCompletedResponse:${id}` : null;
    }
    participantCompletionKey() {
        const gameId = String(this.gameData.gameId || '');
        const responseId = String(this.gameData.qualtricsId || '');
        if (!/^[A-Za-z0-9_-]{3,200}$/.test(gameId) ||
            !/^[A-Za-z0-9_-]{3,200}$/.test(responseId) || gameId === `game_${responseId}`) return null;
        return `survivalCompletedParticipant:${gameId}`;
    }
    participantCompletionResponse() {
        const key = this.participantCompletionKey();
        try { return key ? String(window.localStorage.getItem(key) || '') : ''; }
        catch (error) { return ''; }
    }
    hasDifferentParticipantCompletion() {
        const previous = this.participantCompletionResponse();
        return /^[A-Za-z0-9_-]{3,200}$/.test(previous) &&
            previous !== String(this.gameData.qualtricsId || '');
    }
    hasConfirmedGameCompletion() {
        const key = this.completionMarkerKey();
        const responseId = String(this.gameData.qualtricsId || '');
        try {
            return Boolean(key && window.localStorage.getItem(key) === '1') ||
                Boolean(responseId && this.participantCompletionResponse() === responseId);
        }
        catch (error) { return false; }
    }
    rememberConfirmedGameCompletion() {
        const key = this.completionMarkerKey();
        const participantKey = this.participantCompletionKey();
        try {
            if (key) window.localStorage.setItem(key, '1');
            if (participantKey) window.localStorage.setItem(participantKey, String(this.gameData.qualtricsId));
        }
        catch (error) { console.warn('A local completion marker could not be stored.'); }
    }
    rememberPriorParticipantCompletion() {
        const key = this.participantCompletionKey();
        try { if (key) window.localStorage.setItem(key, 'other-response'); }
        catch (error) { console.warn('A local completion marker could not be stored.'); }
    }
    installCompletionMarkerListener() {
        const key = this.completionMarkerKey();
        const participantKey = this.participantCompletionKey();
        if (!key && !participantKey) return;
        const onStorage = event => {
            if (event.key === key && event.newValue === '1' && !this.disableBackNavigation) {
                this.showAlreadyCompletedScreen();
            } else if (event.key === participantKey &&
                /^[A-Za-z0-9_-]{3,200}$/.test(String(event.newValue || '')) && !this.disableBackNavigation) {
                if (event.newValue === String(this.gameData.qualtricsId)) this.showAlreadyCompletedScreen();
                else this.showPreviouslyCompletedParticipantScreen();
            }
        };
        window.addEventListener('storage', onStorage);
        this.events.once('shutdown', () => window.removeEventListener('storage', onStorage));
    }
    showAlreadyCompletedScreen() {
        this.showCompletedTaskNotice('You have already completed this task.\n\nPlease return to your survey to finish.');
    }
    showPreviouslyCompletedParticipantScreen() {
        this.showCompletedTaskNotice('You have already completed this task.\n\nPlease contact the researcher for help.');
    }
    showCompletedTaskNotice(message) {
        this.activeTimingScreen = null;
        this.disableBackNavigation = true;
        this.clearQuestionScreen();
        this.clearGameObjects();
        this.addQuestionObject(this.add.rectangle(640, 360, 1000, 500, 16777215).setStrokeStyle(4, 0));
        this.addQuestionObject(this.add.text(640, 290, message, {
                fontSize: '30px', color: '#000000', align: 'center',
                wordWrap: {width: 850}, lineSpacing: 10
            }).setOrigin(0.5));
        this.createNextButton(640, 520, 'Return to survey', () => {
            window.close();
            this.addQuestionObject(this.add.text(640, 630,
                'If this tab stays open, close it and return to the survey.', {
                    fontSize: '22px', color: '#000000', align: 'center', wordWrap: {width: 850}
                }).setOrigin(0.5));
        }, 360);
    }
    assignSelfInterestPerson() {
        const people = ['Person A', 'Person B', 'Person C'];
        const assignmentId = this.gameData.gameId || this.gameData.qualtricsId;
        const storageKey = assignmentId ? `survivalGameSelfInterestPerson:${ assignmentId }` : null;
        if (storageKey) {
            try {
                const storedPerson = sessionStorage.getItem(storageKey);
                if (people.includes(storedPerson)) {
                    return storedPerson;
                }
            } catch (error) {
            }
        }
        let randomValue = Math.random();
        if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
            const randomArray = new Uint32Array(1);
            window.crypto.getRandomValues(randomArray);
            randomValue = randomArray[0] / 4294967296;
        }
        const assignedPerson = people[Math.floor(randomValue * people.length)];
        if (storageKey) {
            try {
                sessionStorage.setItem(storageKey, assignedPerson);
            } catch (error) {
            }
        }
        return assignedPerson;
    }
    isMobileDevice() {
        return window.innerWidth < 900 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    }
    isPortraitMode() {
        return window.innerHeight > window.innerWidth;
    }
    showRotatePhoneScreen(nextFunction) {
        this.enterRecordedScreen('showRotatePhoneScreen', () => this.showRotatePhoneScreen(nextFunction));
        this.clearQuestionScreen();
        this.clearGameObjects();
        this.addQuestionObject(this.add.rectangle(640, 360, 1080, 430, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, 310, 'If you are using a cell phone, please rotate your phone sideways to continue.', {
            fontSize: '34px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 900 }
        }).setOrigin(0.5));
        this.createNextButton(640, 520, 'Continue', () => {
            nextFunction.call(this);
        });
    }
    showInstructionScreen() {
        const instructionIndex = this.instructionIndex;
        this.enterRecordedScreen('instruction_' + (instructionIndex + 1), () => {
            this.instructionIndex = instructionIndex;
            this.showInstructionScreen();
        });
        this.cameras.main.setBackgroundColor('#ffffff');
        this.clearQuestionScreen();
        this.addQuestionObject(this.add.rectangle(640, 360, 1000, 500, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(260, 145, 'Instructions', {
            fontSize: '36px',
            color: '#000000'
        }));
        const instructionStyle = {
            fontSize: '27px',
            color: '#000000',
            wordWrap: { width: 760 },
            lineSpacing: 8
        };
        if (this.instructionIndex === 2) {
            instructionStyle.fontSize = '25px';
            instructionStyle.wordWrap = { width: 585 };
        }
        if (this.instructionIndex === 4) {
            this.showPersonIntroduction();
        } else {
            // Center each paragraph by its actual height, leaving the phone
            // threshold example enough space below the text.
            const instructionY = this.phonePortrait && this.instructionIndex === 2 ? 360 : 390;
            this.addQuestionObject(this.add.text(
                this.instructionIndex === 2 ? 195 : 260,
                instructionY,
                this.instructionScreens[this.instructionIndex], instructionStyle)
                .setOrigin(0, 0.5).setName('instructionBody'));
            if (this.instructionIndex === 2) this.showSurvivalThresholdExample();
        }
        this.createNextButton(640, 675, 'Next', () => {
            this.instructionIndex += 1;
            if (this.instructionIndex < this.instructionScreens.length) {
                this.showInstructionScreen();
            } else {
                this.showSurvivalCheckQuestion();
            }
        });
    }
    showPersonIntroduction() {
        const paragraphs = this.instructionScreens[4].split(/\n\s*\n/);
        const people = [
            { key: 'A', color: 3381606 },
            { key: 'B', color: 3368652 },
            { key: 'C', color: 13382451 }
        ];
        people.forEach((person, index) => {
            const portrait = this.phonePortrait;
            const top = portrait ? 365 + index * 220 : 225 + index * 125;
            const avatar = this.createStaticHumanAvatar(
                portrait ? 105 : 225, top + (portrait ? 50 : 30), '',
                portrait ? 0.7 : 0.52, person.color, 0, false
            ).setName('instructionPerson' + person.key);
            const text = this.add.text(portrait ? 165 : 305, top, paragraphs[index].trim(), {
                fontSize: portrait ? '32px' : '27px',
                color: '#000000',
                wordWrap: { width: portrait ? 480 : 740 },
                lineSpacing: 8
            }).setName('instructionDescription' + person.key);
            // These portrait coordinates already use the tall phone canvas.
            if (portrait) {
                avatar._portraitPositioned = true;
                text._portraitPositioned = true;
            }
            this.addQuestionObject(avatar);
            this.addQuestionObject(text);
        });
    }
    showSurvivalThresholdExample() {
        if (this.phonePortrait) {
            // The instruction text wraps to the full phone width; keep the
            // eight-piece example below it rather than over the last lines.
            for (let index = 0; index < 8; index += 1) {
                const fruit = this.createFoodFruit(202.5 + index * 45, 905, 2.5);
                fruit._portraitPositioned = true;
                this.addQuestionObject(fruit);
            }
            const label = this.add.text(360, 962, '8 pieces', {
                fontSize: '32px', color: '#000000'
            }).setOrigin(0.5);
            label._portraitPositioned = true;
            this.addQuestionObject(label);
            return;
        }
        const centerX = 975;
        const fruitScale = 2.5;
        for (let index = 0; index < 8; index += 1) {
            const fruitX = centerX + (index % 4 - 1.5) * 40;
            const fruitY = 355 + Math.floor(index / 4) * 40;
            this.addQuestionObject(this.createFoodFruit(fruitX, fruitY, fruitScale));
        }
        this.addQuestionObject(this.add.text(centerX, 470, '8 pieces', {
            fontSize: '24px',
            color: '#000000'
        }).setOrigin(0.5));
    }
    showSurvivalCheckQuestion() {
        this.enterRecordedScreen('showSurvivalCheckQuestion');
        this.clearQuestionScreen();
        this.addQuestionObject(this.add.rectangle(640, 360, 900, 450, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(250, 175, 'How many pieces of food does each person need to survive the day?', {
            fontSize: '30px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 780 }
        }));
        let choices = [6, 8, 10];
        if (Phaser.Math.Between(0, 1) === 1) choices.reverse();
        const previousChoices = this.gameData.answerChoiceOrders?.survivalCheck
            ?.map(choice => Number.parseInt(choice.label, 10));
        if (previousChoices?.length === choices.length &&
            previousChoices.every(amount => choices.includes(amount))) choices = previousChoices;
        choices.forEach((amount, index) => this.createSurvivalCheckButton(640, 340 + index * 80, amount + ' pieces', amount === 8));

    }
    createSurvivalCheckButton(centerX, centerY, label, isCorrect) {
        this.recordDisplayedAnswer('survivalCheck', label, label);
        const paddingX = 24;
        const paddingY = 14;
        const text = this.add.text(centerX, centerY, label, {
            fontSize: this.phonePortrait ? '32px' : '24px',
            color: '#000000'
        }).setOrigin(0.5);
        const button = this.add.rectangle(centerX, centerY,
            this.phonePortrait ? 560 : text.width + paddingX * 2,
            this.phonePortrait ? 100 : text.height + paddingY * 2, 14540253);
        button._portraitNativeSize = this.phonePortrait;
        button.setStrokeStyle(2, 0);
        button.setInteractive(new Phaser.Geom.Rectangle(-(button.width + 40) / 2, -(button.height + 30) / 2, button.width + 40, button.height + 30), Phaser.Geom.Rectangle.Contains);
        button.setDepth(1);
        text.setDepth(2);
        this.addQuestionObject(button);
        this.addQuestionObject(text);
        button.on('pointerdown', () => {
            if (this.gameData.thresholdCheckChoice === null) {
                this.gameData.survivalCheck = label;
                this.gameData.thresholdCheckChoice = label;
                this.gameData.thresholdCheckPassed = isCorrect;
            }
            if (isCorrect) {
                this.showSurvivalCheckFeedback('Correct.');
            } else {
                this.showSurvivalCheckFeedback('No, each person needs 8 pieces of food today to survive.');
            }
        });
    }
    showSurvivalCheckFeedback(message) {
        this.enterRecordedScreen('showSurvivalCheckFeedback', () => this.showSurvivalCheckFeedback(message));
        this.clearQuestionScreen();
        this.addQuestionObject(this.add.rectangle(640, 360, 900, 320, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(250, 345, message, {
            fontSize: '30px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 780 }
        }).setOrigin(0, 0.5).setName('survivalCheckFeedback'));
        this.createNextButton(640, 520, 'Start Task', () => {
            this.startFoodCollectionTask();
        }, this.phonePortrait ? 240 : 160);
    }
    startFoodCollectionTask() {
        this.enterRecordedScreen('startFoodCollectionTask');
        this.clearQuestionScreen();
        this.clearGameObjects();
        this.foodCounts = {
            'Person C': 0,
            'Person B': 0,
            'Person A': 0
        };
        this.addGameObject(this.add.text(40, 60, 'Click each person, then click the tree to collect food for that person. Repeat until all three people have collected food. Select Next to continue.', {
            fontSize: '26px',
            color: '#000000',
            wordWrap: { width: 900 },
            lineSpacing: 6,
            backgroundColor: '#ffffff',
            padding: {
                x: 12,
                y: 8
            }
        }));
        this.drawTree();
        this.avatars = [];
        this.selectedAvatar = null;
        this.foodCollectionNextShown = false;
        const baselineY = 360;
        const personC = this.createHumanAvatar(730, baselineY, 'Person C', 1.24, 13382451, 0);
        const personB = this.createHumanAvatar(450, baselineY, 'Person B', 1.24, 3368652, 0);
        const personA = this.createHumanAvatar(170, baselineY, 'Person A', 1.24, 3381606, 0);
        this.avatars.push(personC, personB, personA);
    }
    drawTree() {
        // The tree's shape and foliage are the same in every condition. Only
        // the pieces of food collected in this task differ.
        const woodColor = 9132587;
        this.addGameObject(this.add.rectangle(1085, 390, 50, 145, woodColor));
        [
            [1038, 330, 115, 10, 40],
            [1132, 330, 125, 10, -30],
            [1062, 280, 110, 7, 67],
            [1108, 280, 110, 7, -67]
        ].forEach(([x, y, width, height, angle]) => {
            const branch = this.add.rectangle(x, y, width, height, woodColor);
            branch.setAngle(angle);
            this.addGameObject(branch);
        });
        [
            [1042, 229, 100, 66, 2062894],
            [1128, 221, 128, 72, 2329141],
            [1015, 275, 82, 72, 3119930],
            [1153, 283, 90, 80, 3976520]
        ].forEach(([x, y, width, height, color]) => {
            this.addGameObject(this.add.ellipse(x, y, width, height, color));
        });

        // Every prefix is spread across the canopy so that, as food is
        // collected, the remaining pieces stay separated and visible.
        const fruitPositions = [
            [1004, 275], [1178, 213], [1136, 309], [1082, 207], [1016, 213],
            [1184, 273], [1130, 243], [1052, 249], [1130, 195], [1040, 291],
            [1094, 243], [1172, 309], [1148, 273], [1046, 207], [1010, 243],
            [1118, 279], [1112, 219], [1148, 219], [1160, 243], [1064, 225],
            [1034, 231], [1028, 261], [1016, 297], [1160, 201], [992, 255],
            [1166, 285], [986, 285], [1100, 201], [1088, 225], [1070, 243]
        ];
        this.treeFruitObjects = fruitPositions.slice(0, this.getFixedFoodCounts().total)
            .map(([x, y]) => this.addGameObject(
                this.createFoodFruit(x, y, this.collectionFruitScale()).setDepth(8)
            ));

        const treeClickZone = this.add.zone(1085, 305, 340, 380);
        treeClickZone.setInteractive({ useHandCursor: true });
        treeClickZone.on('pointerdown', () => {
            this.collectFoodFromTree();
        });
        this.addGameObject(treeClickZone);
    }
    updateTreeFruitVisibility() {
        const collected = ['Person A', 'Person B', 'Person C']
            .reduce((sum, person) => sum + (this.foodCounts[person] || 0), 0);
        const remaining = Math.max(0, this.getFixedFoodCounts().total - collected);
        (this.treeFruitObjects || []).forEach((fruit, index) => {
            fruit.setVisible(index < remaining);
        });
    }
    createBasket(x, y, scale) {
        const basket = this.add.container(x, y);
        const basketColor = 0xb87a38;
        const basketDark = 0x5c3517;
        const basketLight = 0xd8a05d;
        // The handle is behind both the basket and individual food objects.
        const handle = this.add.graphics();
        handle.lineStyle(2.3 * scale, basketDark).beginPath()
            .moveTo(-27 * scale, 0).lineTo(-27 * scale, -29.5 * scale)
            .lineTo(-25 * scale, -33 * scale).lineTo(-20 * scale, -37 * scale)
            .lineTo(-13 * scale, -40 * scale).lineTo(0, -42 * scale)
            .lineTo(13 * scale, -40 * scale).lineTo(20 * scale, -37 * scale)
            .lineTo(25 * scale, -33 * scale).lineTo(27 * scale, -29.5 * scale)
            .lineTo(27 * scale, 0).strokePath();
        const body = this.add.graphics();
        const shape = [
            {x: -28 * scale, y: 0}, {x: 28 * scale, y: 0},
            {x: 25 * scale, y: 28.5 * scale}, {x: -25 * scale, y: 28.5 * scale}
        ];
        body.fillStyle(basketColor).fillPoints(shape, true);
        body.lineStyle(2 * scale, basketDark).strokePoints(shape, true);
        const rim = this.add.rectangle(0, 0, 57 * scale, 3 * scale, basketLight);
        rim.setStrokeStyle(1.2 * scale, basketDark);
        basket.add([handle, body, rim]);
        return basket;
    }
    createBasketHoldingArm(scale, skinColor) {
        const arm = this.add.graphics();
        const basketScale = this.getBasketScale(scale);
        const gripX = this.getBasketAnchorX(scale) - 27 * basketScale;
        const gripY = 31 * scale - 29.5 * basketScale;
        arm.fillStyle(skinColor).fillPoints([
            {x: 21 * scale, y: -18 * scale}, {x: 28 * scale, y: -18 * scale},
            {x: gripX + 3 * basketScale, y: gripY - 4 * basketScale},
            {x: gripX - 3 * basketScale, y: gripY + 4 * basketScale},
            {x: 25 * scale, y: -7 * scale}
        ], true);
        return arm;
    }
    createBasketGrip(scale, skinColor) {
        const grip = this.add.graphics();
        // The near upright of the handle runs through the closed hand.
        const basketScale = this.getBasketScale(scale);
        const x = this.getBasketAnchorX(scale) - 27 * basketScale;
        const y = 31 * scale - 29.5 * basketScale;
        grip.fillStyle(skinColor).fillRoundedRect(x - 5 * basketScale, y - 6 * basketScale, 10 * basketScale, 12 * basketScale, 3 * basketScale);
        grip.lineStyle(1 * basketScale, 0x51301d).strokeRoundedRect(x - 5 * basketScale, y - 6 * basketScale, 10 * basketScale, 12 * basketScale, 3 * basketScale);
        grip.lineStyle(0.7 * basketScale, 0x51301d);
        [-2, 1, 4].forEach(finger => grip.lineBetween(x + finger * basketScale, y - basketScale, x + finger * basketScale, y + 4 * basketScale));
        return grip;
    }
    createBasketThresholdMarker(x, y, scale) {
        // Plain line at the gap between piece eight and piece nine.
        return this.add.container(x, y, [this.add.rectangle(0, 0, 56 * scale, 1.1 * scale, 0x30200e)]);
    }
    createHumanAvatar(x, y, label, scale, shirtColor, startingFood = 0) {
        const avatar = this.add.container(x, y);
        const skinColor = 11893327;
        const hairColor = 7028509;
        const pantsColor = 3355443;
        avatar.add([
            this.add.rectangle(0, -18 * scale, 10 * scale, 14 * scale, skinColor),
            this.add.circle(0, -43 * scale, 24 * scale, skinColor),
            this.add.ellipse(0, -64 * scale, 46 * scale, 18 * scale, hairColor),
            this.add.ellipse(-17 * scale, -55 * scale, 12 * scale, 18 * scale, hairColor),
            this.add.ellipse(17 * scale, -55 * scale, 12 * scale, 18 * scale, hairColor),
            this.add.circle(-8 * scale, -43 * scale, 2.7 * scale, 0),
            this.add.circle(8 * scale, -43 * scale, 2.7 * scale, 0),
            this.add.rectangle(0, -35 * scale, 3 * scale, 9 * scale, 10181678),
            this.add.rectangle(0, -27 * scale, 12 * scale, 2 * scale, 0),
            this.add.rectangle(0, 8 * scale, 46 * scale, 64 * scale, shirtColor),
            this.add.rectangle(-32 * scale, 10 * scale, 10 * scale, 52 * scale, skinColor),
            this.createBasketHoldingArm(scale, skinColor),
            this.createBasket(this.getBasketAnchorX(scale), 31 * scale, this.getBasketScale(scale)),
            this.createBasketGrip(scale, skinColor),
            this.add.rectangle(-12 * scale, 71 * scale, 14 * scale, 48 * scale, pantsColor),
            this.add.rectangle(12 * scale, 71 * scale, 14 * scale, 48 * scale, pantsColor),
            this.add.text(0, 135 * scale, label, {
                fontSize: this.phonePortrait ? '32px' : '22px',
                color: '#000000'
            }).setOrigin(0.5)
        ]);
        const selectPerson = () => {
            this.selectAvatar(avatar);
        };
        const clickZones = [
            this.add.zone(0, -47 * scale, 70 * scale, 65 * scale),
            this.add.zone(0, 8 * scale, 65 * scale, 78 * scale),
            this.add.zone(-32 * scale, 10 * scale, 32 * scale, 70 * scale),
            this.add.zone(32 * scale, 10 * scale, 32 * scale, 70 * scale),
            this.add.zone(this.getBasketAnchorX(scale), 25.5 * scale, 74 * scale, 96 * scale),
            this.add.zone(-12 * scale, 75 * scale, 32 * scale, 65 * scale),
            this.add.zone(12 * scale, 75 * scale, 32 * scale, 65 * scale)
        ];
        clickZones.forEach(zone => {
            zone.setInteractive({ useHandCursor: true });
            zone.on('pointerdown', selectPerson);
            avatar.add(zone);
        });
        avatar.personLabel = label;
        avatar.foodCount = 0;
        avatar.basketScale = scale;
        for (let i = 0; i < startingFood; i += 1) {
            avatar.foodCount += 1;
            const position = avatar.foodCount - 1;
            const appleX = this.getBasketAnchorX(scale) + this.getBasketFoodOffset(position, scale, startingFood).x;
            const appleY = 31 * scale + this.getBasketFoodOffset(position, scale, startingFood).y;
            avatar.add(this.createFoodFruit(appleX, appleY, this.collectionFruitScale()));
        }
        this.addGameObject(avatar);
        const marker = this.createBasketThresholdMarker(x + this.getBasketAnchorX(scale), y + 31 * scale, this.getBasketScale(scale)).setDepth(101);
        if (this.phonePortrait) {
            marker.setPosition(avatar.x + this.getBasketAnchorX(scale), avatar.y + 31 * scale);
            marker._portraitPositioned = true;
        }
        this.addGameObject(marker);
        return avatar;
    }
    showFoodCollectionNextButtonIfReady() {
        const allThreeCollected = this.foodCounts['Person C'] > 0 && this.foodCounts['Person B'] > 0 && this.foodCounts['Person A'] > 0;
        if (allThreeCollected && !this.foodCollectionNextShown) {
            this.foodCollectionNextShown = true;
            this.createGameNextButton(640, 675, 'Next', () => {
                this.showDistributionDisplay();
            });
        }
    }
    collectFoodFromTree() {
        if (!this.selectedAvatar) {
            return;
        }
        const fixedFood = this.getFixedFoodCounts();
        const person = this.selectedAvatar.personLabel;
        if (person === 'Person C') {
            this.gameData.treeClicks.personC += 1;
            if (this.foodCounts[person] > 0) {
                return;
            }
            this.foodCounts[person] = fixedFood.personC;
            this.gameData.treeFruitCollected.personC = fixedFood.personC;
            this.addFoodToBasket(this.selectedAvatar, fixedFood.personC);
            this.updateTreeFruitVisibility();
            this.showFoodCollectionNextButtonIfReady();
            return;
        }
        if (person === 'Person B') {
            this.gameData.treeClicks.personB += 1;
            if (this.foodCounts[person] > 0) {
                return;
            }
            this.foodCounts[person] = fixedFood.personB;
            this.gameData.treeFruitCollected.personB = fixedFood.personB;
            this.addFoodToBasket(this.selectedAvatar, fixedFood.personB);
            this.updateTreeFruitVisibility();
            this.showFoodCollectionNextButtonIfReady();
            return;
        }
        if (person === 'Person A') {
            this.gameData.treeClicks.personA += 1;
            if (this.foodCounts[person] > 0) {
                return;
            }
            this.foodCounts[person] = fixedFood.personA;
            this.gameData.treeFruitCollected.personA = fixedFood.personA;
            this.addFoodToBasket(this.selectedAvatar, fixedFood.personA);
            this.updateTreeFruitVisibility();
            this.showFoodCollectionNextButtonIfReady();
        }
    }
    addFoodToBasket(avatar, amount) {
        const scale = avatar.basketScale;
        const total = avatar.foodCount + amount;
        for (let i = 0; i < amount; i += 1) {
            avatar.foodCount += 1;
            const position = avatar.foodCount - 1;
            const appleX = this.getBasketAnchorX(scale) + this.getBasketFoodOffset(position, scale, total).x;
            const appleY = 31 * scale + this.getBasketFoodOffset(position, scale, total).y;
            avatar.add(this.createFoodFruit(appleX, appleY, this.collectionFruitScale()));
        }
    }
    selectAvatar(avatar) {
        this.selectedAvatar = avatar;
        this.avatars.forEach(person => {
            if (person.selectionBox) {
                person.selectionBox.destroy();
                person.selectionBox = null;
            }
            person.setDepth(10);
        });
        avatar.setDepth(100);
        avatar.selectionBox = this.add.rectangle(avatar.x + 28 * avatar.basketScale, avatar.y + 7.5 * avatar.basketScale, 150 * avatar.basketScale, 195 * avatar.basketScale, 0, 0);
        avatar.selectionBox._portraitPositioned = true;
        avatar.selectionBox.setStrokeStyle(5, 0x0066cc);
        avatar.selectionBox.setDepth(99);
        this.addGameObject(avatar.selectionBox);
    }
    update() {
    }
    showDistributionDisplay() {
        this.enterRecordedScreen('showDistributionDisplay');
        this.clearGameObjects();
        this.clearQuestionScreen();
        this.cameras.main.setBackgroundColor('#ffffff');
        const fixedFood = this.getFixedFoodCounts();
        this.blanketFoodCount = 0;
        this.totalFoodToCount = fixedFood.total;
        this.distributionNextShown = false;
        this.countingSelectedPerson = null;
        this.countingFoodsByPerson = {
            'Person C': [],
            'Person B': [],
            'Person A': []
        };
        this.countingPersonCompleted = {
            'Person C': false,
            'Person B': false,
            'Person A': false
        };
        this.countingPersonSelectors = {};
        const baselineY = 170;
        const people = [
            {
                label: 'Person C',
                x: 1000,
                scale: 1.2,
                color: 13382451,
                foodAmount: fixedFood.personC
            },
            {
                label: 'Person B',
                x: 620,
                scale: 1.2,
                color: 3368652,
                foodAmount: fixedFood.personB
            },
            {
                label: 'Person A',
                x: 230,
                scale: 1.2,
                color: 3381606,
                foodAmount: fixedFood.personA
            }
        ];
        people.forEach(person => {
            this.addQuestionObject(this.createStaticHumanAvatar(person.x, baselineY, person.label, person.scale, person.color, 0, true, 160));
            const selectorX = (this.phonePortrait ? this.portraitX(person.x) : person.x) + 26 * person.scale;
            const selectorY = (this.phonePortrait ? this.portraitY(baselineY) : baselineY) + 36 * person.scale;
            const selector = this.add.rectangle(selectorX, selectorY, 150 * person.scale, 230 * person.scale, 16777215, 0);
            selector._portraitPositioned = this.phonePortrait;
            selector.setInteractive({ useHandCursor: true });
            selector.setDepth(5);
            selector.on('pointerdown', () => {
                this.selectPersonForFoodDump(person.label);
            });
            this.countingPersonSelectors[person.label] = selector;
            this.addQuestionObject(selector);
            // Keep the original click target, but draw its outline above the name.
            const outlineY = (this.phonePortrait ? this.portraitY(baselineY) : baselineY) + 7.5 * person.scale;
            const outline = this.add.rectangle(selectorX, outlineY, 150 * person.scale, 195 * person.scale, 16777215, 0);
            outline._portraitPositioned = this.phonePortrait;
            outline.setDepth(5);
            selector.feedbackOutline = outline;
            this.addQuestionObject(outline);
            this.createCountingFoodPieces(person.x, baselineY, person.scale, person.foodAmount, person.label);
        });
        this.blanket = this.add.rectangle(640, 425, 420, 115, 14216447);
        this.blanket.setStrokeStyle(4, 3364215);
        this.blanket.setDepth(1);
        this.blanket.setInteractive({ useHandCursor: true });
        this.blanket.on('pointerdown', () => {
            this.dumpSelectedPersonFoodToBlanket();
        });
        this.addQuestionObject(this.blanket);
        const blanketLabel = this.add.text(640, 425, 'Blanket', {
            fontSize: '24px',
            color: '#000000'
        }).setOrigin(0.5);
        blanketLabel.setDepth(2);
        this.addQuestionObject(blanketLabel);
        this.blanketCounterText = this.add.text(640, 515, 'Pieces counted: 0', {
            fontSize: '26px',
            color: '#000000'
        }).setOrigin(0.5);
        this.blanketCounterText.setDepth(2);
        this.addQuestionObject(this.blanketCounterText);
        this.countingInstructionText = this.add.text(640, 575, 'Click a person, then click the blanket to count all of that person\'s food.', {
            fontSize: '22px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 }
        }).setOrigin(0.5);
        this.addQuestionObject(this.countingInstructionText);
    }
    createCountingFoodPieces(avatarX, avatarY, scale, foodAmount, personLabel) {
        for (let i = 0; i < foodAmount; i += 1) {
            const foodX = (this.phonePortrait ? this.portraitX(avatarX) : avatarX) + this.getBasketAnchorX(scale) + this.getBasketFoodOffset(i, scale, foodAmount).x;
            const foodY = (this.phonePortrait ? this.portraitY(avatarY) : avatarY) + 31 * scale + this.getBasketFoodOffset(i, scale, foodAmount).y;
            const food = this.createFoodFruit(foodX, foodY, this.basketFruitScale(scale));
            food._portraitPositioned = this.phonePortrait;
            food.setDepth(10);
            food.counted = false;
            food.sourcePerson = personLabel;
            this.countingFoodsByPerson[personLabel].push(food);
            this.addQuestionObject(food);
        }
    }
    getCountingBlanketFoodPosition(index) {
        const side = index % 2 === 0 ? -1 : 1;
        const slot = Math.floor(index / 2);
        return [side * (90 + slot % 3 * 35), -42 + Math.floor(slot / 3) * 24];
    }
    selectPersonForFoodDump(personLabel) {
        if (this.countingPersonCompleted[personLabel]) {
            this.countingSelectedPerson = null;
            Object.entries(this.countingPersonSelectors).forEach(([label, selector]) => {
                if (this.countingPersonCompleted[label]) selector.feedbackOutline.setStrokeStyle(3, 7829367, 1);
                else selector.feedbackOutline.setStrokeStyle(0, 1797946, 0);
            });
            this.countingInstructionText.setText(`${ personLabel }'s food has already been counted.`);
            return;
        }
        this.countingSelectedPerson = personLabel;
        Object.entries(this.countingPersonSelectors).forEach(([label, selector]) => {
            if (this.countingPersonCompleted[label]) {
                selector.feedbackOutline.setStrokeStyle(3, 7829367, 1);
            } else if (label === personLabel) {
                selector.feedbackOutline.setStrokeStyle(5, 0x0066cc, 1);
            } else {
                selector.feedbackOutline.setStrokeStyle(0, 1797946, 0);
            }
        });
        this.countingInstructionText.setText(`${ personLabel } selected. Now click the blanket.`);
    }
    dumpSelectedPersonFoodToBlanket() {
        if (!this.countingSelectedPerson) {
            this.countingInstructionText.setText('Select a person first, then click the blanket.');
            return;
        }
        const selectedPerson = this.countingSelectedPerson;
        const remainingFood = this.countingFoodsByPerson[selectedPerson].filter(food => !food.counted);
        if (remainingFood.length === 0) {
            this.countingSelectedPerson = null;
            this.countingInstructionText.setText(`${ selectedPerson }'s food has already been counted.`);
            return;
        }
        this.gameData.totalFoodCountPersonDumps += 1;
        remainingFood.forEach(food => {
            const blanketPosition = this.getCountingBlanketFoodPosition(this.blanketFoodCount);
            food.counted = true;
            food.x = this.blanket.x + blanketPosition[0];
            food.y = this.blanket.y + blanketPosition[1];
            food.setDepth(20);
            this.blanketFoodCount += 1;
        });
        this.countingPersonCompleted[selectedPerson] = true;
        this.blanketCounterText.setText(`Pieces counted: ${ this.blanketFoodCount }`);
        this.countingInstructionText.setText(`${ selectedPerson }'s food is on the blanket.`);
        this.countingSelectedPerson = null;
        Object.entries(this.countingPersonSelectors).forEach(([label, selector]) => {
            if (this.countingPersonCompleted[label]) {
                selector.feedbackOutline.setStrokeStyle(3, 7829367, 1);
            } else {
                selector.feedbackOutline.setStrokeStyle(0, 1797946, 0);
            }
        });
        this.showTotalFoodCountNextButtonIfReady();
    }
    // Practice has its own local state and never changes the real allocation.
    showFoodMovePractice() {
        if (this.activeTimingScreen === 'showDistributionDisplay') {
            const previous = this.navigationHistory[this.navigationIndex];
            if (previous && previous.name === 'showDistributionDisplay') {
                const completed = { ...this.countingPersonCompleted };
                const dumps = this.gameData.totalFoodCountPersonDumps;
                previous.render = () => {
                    this.showDistributionDisplay();
                    Object.entries(completed).forEach(([person, done]) => {
                        if (done) {
                            this.selectPersonForFoodDump(person);
                            this.dumpSelectedPersonFoodToBlanket();
                        }
                    });
                    this.gameData.totalFoodCountPersonDumps = dumps;
                };
            }
        }
        this.foodMovePractice ||= { completed: false, selected: false };
        this.enterRecordedScreen('practice_food_move', () => this.showFoodMovePractice());
        this.drawFoodMovePractice();
    }
    drawFoodMovePractice() {
        this.clearQuestionScreen();
        this.clearGameObjects();
        const practice = this.foodMovePractice;
        this.input.dragDistanceThreshold = 6;
        this.addQuestionObject(this.add.rectangle(640, 360, 1120, 650, 16777215).setStrokeStyle(3, 0));
        this.addQuestionObject(this.add.text(640, 105, 'Practice moving food', {
            fontSize: '30px', color: '#000000', align: 'center', wordWrap: { width: 980 }
        }).setOrigin(0.5));
        this.addQuestionObject(this.add.text(640, 180,
            'Drag the outlined piece from Person 1 to Person 2, or tap the piece and then Person 2.', {
                fontSize: '25px', color: '#000000', align: 'center', wordWrap: { width: 980 }, lineSpacing: 6
            }).setOrigin(0.5));
        this.addQuestionObject(this.add.text(640, this.phonePortrait ? 250 : 235,
            "This is practice. It will not change the group's food.", {
                fontSize: '22px', color: '#000000', align: 'center', wordWrap: { width: 980 }, lineSpacing: 6
            }).setOrigin(0.5));
        const people = [
            { label: 'Person 1', x: 400, color: 3381606 },
            { label: 'Person 2', x: 880, color: 3368652 }
        ];
        const baselineY = 350;
        const scale = 1.2;
        people.forEach(person => {
            this.addQuestionObject(this.createStaticHumanAvatar(person.x, baselineY, person.label, scale, person.color, 0));
        });
        const targetX = (this.phonePortrait ? this.portraitX(people[1].x) : people[1].x) + 42;
        const targetY = this.phonePortrait ? this.portraitY(baselineY) : baselineY;
        const targetWidth = this.phonePortrait ? 200 : 240;
        const target = this.add.zone(targetX, targetY, targetWidth, 330).setRectangleDropZone(targetWidth, 330);
        target._portraitPositioned = this.phonePortrait;
        target.setInteractive({ useHandCursor: true });
        target.on('pointerup', () => {
            if (practice.selected && !practice.completed) this.completeFoodMovePractice();
        });
        this.addQuestionObject(target);
        const statusText = this.add.text(640, 565,
            practice.completed ? 'Good. You moved one piece of food.' : 'Move the outlined piece to Person 2 to continue.', {
                fontSize: '22px', color: '#000000', align: 'center', wordWrap: { width: 980 }, lineSpacing: 6
            }).setOrigin(0.5);
        const holder = practice.completed ? people[1] : people[0];
        const offset = this.getBasketFoodOffset(0, scale, 1);
        const fruitX = (this.phonePortrait ? this.portraitX(holder.x) : holder.x) + this.getBasketAnchorX(scale) + offset.x;
        const fruitY = (this.phonePortrait ? this.portraitY(baselineY) : baselineY) + 31 * scale + offset.y;
        const fruit = this.createFoodFruit(fruitX, fruitY, this.basketFruitScale(scale));
        fruit._portraitPositioned = this.phonePortrait;
        fruit.setDepth(20);
        if (!practice.completed) {
            fruit.setStrokeStyle(practice.selected ? 5 : 1.25, practice.selected ? 0x0066cc : 0);
            fruit.setInteractive({hitArea: new Phaser.Geom.Circle(6, 8, 49), hitAreaCallback: Phaser.Geom.Circle.Contains, useHandCursor: true});
            this.input.setDraggable(fruit);
            fruit.on('pointerdown', () => { fruit.wasDragged = false; });
            fruit.on('pointerup', () => {
                if (!fruit.wasDragged) {
                    practice.selected = true;
                    fruit.setStrokeStyle(5, 0x0066cc);
                }
            });
            fruit.on('dragstart', () => { practice.selected = false; fruit.wasDragged = true; fruit.setDepth(100); statusText.setText('Move the outlined piece to Person 2 to continue.'); });
            fruit.on('drag', (pointer, dragX, dragY) => { fruit.x = dragX; fruit.y = dragY; });
            fruit.on('dragend', pointer => {
                const release = pointer.positionToCamera(this.cameras.main);
                if (Phaser.Geom.Rectangle.Contains(target.getBounds(), release.x, release.y)) {
                    this.completeFoodMovePractice();
                } else {
                    practice.selected = false;
                    this.drawFoodMovePractice();
                }
            });
        }
        this.addQuestionObject(fruit);
        this.addQuestionObject(statusText);
        if (practice.completed) this.createNextButton(640, 675, 'Next', () => this.showFoodMoveSizeExplanation());
    }
    completeFoodMovePractice() {
        if (this.foodMovePractice.completed) return;
        this.foodMovePractice.completed = true;
        this.foodMovePractice.selected = false;
        this.drawFoodMovePractice();
    }
    showFoodMoveSizeExplanation() {
        this.enterRecordedScreen('practice_food_move_size', () => this.showFoodMoveSizeExplanation());
        this.clearQuestionScreen();
        this.clearGameObjects();
        this.addQuestionObject(this.add.rectangle(640, 360, 1120, 650, 16777215).setStrokeStyle(3, 0));
        this.addQuestionObject(this.add.text(640, 105, 'Pieces per move', {
            fontSize: '30px', color: '#000000', align: 'center', wordWrap: { width: 980 }
        }).setOrigin(0.5));
        this.addQuestionObject(this.add.text(640, 245,
            'Choose 1, 2, or 4 pieces per move.\n\nDrag a piece, or tap a piece and then a person. Up to that many pieces will move. If there are fewer, only the available pieces will move.', {
                fontSize: '25px', color: '#000000', align: 'center', wordWrap: { width: 980 }, lineSpacing: 6
            }).setOrigin(0.5));
        [1, 2, 4].forEach((amount, index) => {
            const x = 360 + index * 280;
            this.addQuestionObject(this.add.rectangle(x, 445, 130, 58, 14540253).setStrokeStyle(2, 0));
            this.addQuestionObject(this.add.text(x, 445, String(amount), {
                fontSize: '24px', color: '#000000', align: 'center'
            }).setOrigin(0.5));
            const centerX = this.phonePortrait ? this.portraitX(x) : x;
            const centerY = this.phonePortrait ? this.portraitY(510) : 510;
            for (let i = 0; i < amount; i++) {
                const fruit = this.createFoodFruit(centerX + (i - (amount - 1) / 2) * 18, centerY, 1.05);
                fruit._portraitPositioned = this.phonePortrait;
                this.addQuestionObject(fruit);
            }
        });
        this.createNextButton(640, 675, 'Next', () => {
            this.showFoodPolicyTransition('Arrange food', 'First, choose how to arrange the food among the members of the group.', () => this.startSelfInterestAllocation('initial'), 'Task 1');
        });
    }
    showTotalFoodCountNextButtonIfReady() {
        if (this.blanketFoodCount === this.totalFoodToCount && !this.distributionNextShown) {
            this.distributionNextShown = true;
            this.time.delayedCall(100, () => {
                this.createNextButton(640, 675, 'Next', () => {
                    this.showFoodMovePractice();
                });
            });
        }
    }
    createDraggableFoodPieces(avatarX, avatarY, scale, foodAmount) {
        const getBlanketFoodPosition = index => {
            const positions = [
                [
                    -150,
                    -25
                ],
                [
                    -115,
                    -25
                ],
                [
                    -80,
                    -25
                ],
                [
                    -150,
                    10
                ],
                [
                    -115,
                    10
                ],
                [
                    -80,
                    10
                ],
                [
                    80,
                    -25
                ],
                [
                    115,
                    -25
                ],
                [
                    150,
                    -25
                ],
                [
                    80,
                    10
                ],
                [
                    115,
                    10
                ],
                [
                    150,
                    10
                ],
                [
                    -150,
                    45
                ],
                [
                    -115,
                    45
                ],
                [
                    -80,
                    45
                ],
                [
                    80,
                    45
                ],
                [
                    115,
                    45
                ],
                [
                    150,
                    45
                ]
            ];
            return positions[index];
        };
        for (let i = 0; i < foodAmount; i += 1) {
            const position = i;
            const startX = avatarX + this.getBasketAnchorX(scale) + this.getBasketFoodOffset(position, scale, foodAmount).x;
            const startY = avatarY + 31 * scale + this.getBasketFoodOffset(position, scale, foodAmount).y;
            const food = this.createFoodFruit(startX, startY, this.basketFruitScale(scale));
            food.setInteractive({hitArea: new Phaser.Geom.Circle(6, 8, 49), hitAreaCallback: Phaser.Geom.Circle.Contains, useHandCursor: true});
            food.setDepth(10);
            food.startX = startX;
            food.startY = startY;
            food.counted = false;
            this.input.setDraggable(food);
            food.on('dragstart', () => {
                food.setDepth(20);
            });
            food.on('drag', (pointer, dragX, dragY) => {
                food.x = dragX;
                food.y = dragY;
            });
            food.on('dragend', () => {
                const blanketBounds = this.blanket.getBounds();
                if (Phaser.Geom.Rectangle.Contains(blanketBounds, food.x, food.y)) {
                    if (!food.counted) {
                        food.counted = true;
                        this.blanketFoodCount += 1;
                        const pilePosition = this.blanketFoodCount - 1;
                        const blanketPosition = getBlanketFoodPosition(pilePosition);
                        food.x = this.blanket.x + blanketPosition[0];
                        food.y = this.blanket.y + blanketPosition[1];
                        this.blanketCounterText.setText(`Pieces counted: ${ this.blanketFoodCount }`);
                        if (this.blanketFoodCount === this.totalFoodToCount && !this.distributionNextShown) {
                            this.distributionNextShown = true;
                            this.time.delayedCall(100, () => {
                                this.createNextButton(640, 675, 'Next', () => {
                                    this.showFoodMovePractice();
                                });
                            });
                        }
                    }
                    food.setDepth(20);
                } else {
                    if (!food.counted) {
                        food.x = food.startX;
                        food.y = food.startY;
                    }
                    food.setDepth(10);
                }
            });
            this.addQuestionObject(food);
        }
    }
    showRedistributionBlock(index = 0) {
        if (!this.gameData.redistributionTaskOrder) {
            this.gameData.redistributionTaskOrder = Phaser.Math.Between(0, 1) === 0
                ? ['equal', 'partial'] : ['partial', 'equal'];
            this.gameData.redistributionBlocksCompleted = [];
        }
        const block = this.gameData.redistributionTaskOrder[index];
        if (!block) {
            this.showRedistributionFeasibility();
            return;
        }
        const ordinal = index === 0 ? 'Second' : 'Third';
        const detail = block === 'equal'
            ? `${ordinal}, see what happens when you divide the food equally among the members of the group.`
            : `${ordinal}, see what happens when you move food from people with more than 8 pieces of food to members of the group with less.`;
        this.showFoodPolicyTransition(block === 'equal' ? 'Equalize food' : 'Redistribute food', detail, () => {
            if (block === 'equal') this.showEqualDivisionTask();
            else this.showPartialRedistributionTask();
        }, `Task ${index + 2}`);
    }
    completeRedistributionBlock(block) {
        const order = this.gameData.redistributionTaskOrder;
        if (!order || !order.includes(block)) throw new Error('Redistribution block order missing');
        if (!this.gameData.redistributionBlocksCompleted.includes(block)) {
            this.gameData.redistributionBlocksCompleted.push(block);
        }
        this.showRedistributionBlock(order.indexOf(block) + 1);
    }

    showEqualDivisionTask(restoreOriginal = false) {
        this.enterRecordedScreen('showEqualDivisionTask');
        this.clearQuestionScreen();
        const fixedFood = this.getFixedFoodCounts();
        const totalFood = fixedFood.total;
        const roleLabels = [
            'Person C',
            'Person B',
            'Person A'
        ];
        const equalShare = totalFood / roleLabels.length;
        this.equalDivisionCounts = {
            'Person C': 0,
            'Person B': 0,
            'Person A': 0
        };
        this.equalDivisionAssignedCount = 0;
        this.equalDivisionCompleted = false;
        this.equalDivisionNextShown = false;
        this.equalDivisionFoods = [];
        this.equalDivisionInstructionText = this.add.text(640, 45, 'Click the blanket to divide the food equally among all three people.', {
            fontSize: '27px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 1000 }
        }).setOrigin(0.5);
        this.addQuestionObject(this.equalDivisionInstructionText);
        this.equalDivisionBlanket = this.add.rectangle(640, 195, 500, 130, 14216447);
        this.equalDivisionBlanket.setStrokeStyle(4, 3364215);
        this.equalDivisionBlanket.setDepth(1);
        this.equalDivisionBlanket.setInteractive({ useHandCursor: true });
        this.addQuestionObject(this.equalDivisionBlanket);
        this.equalDivisionBlanketLabel = this.add.text(640, 285, 'Click the blanket', {
            fontSize: '24px',
            color: '#000000'
        }).setOrigin(0.5);
        this.equalDivisionBlanketLabel.setDepth(2);
        this.addQuestionObject(this.equalDivisionBlanketLabel);
        const baselineY = 430;
        this.equalDivisionBaselineY = baselineY;
        this.addQuestionObject(this.createStaticHumanAvatar(1020, baselineY, 'Person C', 1.12, 13382451, 0));
        this.addQuestionObject(this.createStaticHumanAvatar(640, baselineY, 'Person B', 1.12, 3368652, 0));
        this.addQuestionObject(this.createStaticHumanAvatar(260, baselineY, 'Person A', 1.12, 3381606, 0));
        this.createEqualDivisionFoodPieces(totalFood);
        if (restoreOriginal) {
            const counts = [fixedFood.personC, fixedFood.personB, fixedFood.personA];
            const scales = [1.12, 1.12, 1.12];
            const centers = [1020, 640, 260];
            let foodIndex = 0;
            roleLabels.forEach((role, index) => {
                const scale = scales[index];
                for (let pile = 0; pile < counts[index]; pile++) {
                    const food = this.equalDivisionFoods[foodIndex++];
                    food.assignedPerson = role;
                    food.setScale(this.basketFruitScale(scale));
                    food.x = (this.phonePortrait ? this.portraitX(centers[index]) : centers[index]) + this.getBasketAnchorX(scale) + this.getBasketFoodOffset(pile, scale, counts[index]).x;
                    food.y = (this.phonePortrait ? this.portraitY(baselineY) : baselineY) + 31 * scale + this.getBasketFoodOffset(pile, scale, counts[index]).y;
                    food.setDepth(20);
                }
                this.equalDivisionCounts[role] = counts[index];
            });
            this.equalDivisionAssignedCount = totalFood;
        }
        this.createSelfInterestActionButton(105, 675, 150, 'Reset', () => {
            this.showEqualDivisionTask(true);
        }, 14540253, '#000000');
        this.equalDivisionBlanket.on('pointerdown', () => {
            if (this.equalDivisionCompleted) {
                return;
            }
            const basketPositions = {
                'Person C': {
                    x: (this.phonePortrait ? this.portraitX(1020) : 1020) + this.getBasketAnchorX(1.12),
                    y: (this.phonePortrait ? this.portraitY(this.equalDivisionBaselineY) : this.equalDivisionBaselineY) + 31 * 1.12,
                    scale: 1.12
                },
                'Person B': {
                    x: (this.phonePortrait ? this.portraitX(640) : 640) + this.getBasketAnchorX(1.12),
                    y: (this.phonePortrait ? this.portraitY(this.equalDivisionBaselineY) : this.equalDivisionBaselineY) + 31 * 1.12,
                    scale: 1.12
                },
                'Person A': {
                    x: (this.phonePortrait ? this.portraitX(260) : 260) + this.getBasketAnchorX(1.12),
                    y: (this.phonePortrait ? this.portraitY(this.equalDivisionBaselineY) : this.equalDivisionBaselineY) + 31 * 1.12,
                    scale: 1.12
                }
            };
            this.equalDivisionFoods.forEach((food, index) => {
                const roleIndex = Math.floor(index / equalShare);
                const roleLabel = roleLabels[roleIndex];
                const pilePosition = index % equalShare;
                const basket = basketPositions[roleLabel];
                food.assignedPerson = roleLabel;
                food.setScale(this.basketFruitScale(basket.scale));
                food.x = basket.x + this.getBasketFoodOffset(pilePosition, basket.scale, equalShare).x;
                food.y = basket.y + this.getBasketFoodOffset(pilePosition, basket.scale, equalShare).y;
                food.setDepth(20);
            });
            this.equalDivisionCounts = {
                'Person C': equalShare,
                'Person B': equalShare,
                'Person A': equalShare
            };
            this.equalDivisionAssignedCount = totalFood;
            this.equalDivisionCompleted = true;
            this.gameData.equalDivisionShortcutUsed = true;
            this.equalDivisionBlanket.disableInteractive();
            this.equalDivisionBlanket.setFillStyle(13097451);
            this.equalDivisionBlanketLabel.setText('Food divided equally');
            this.equalDivisionInstructionText.setText(`The food has been divided equally. \n \n Each person now has ${ equalShare } pieces.`);
            if (!this.equalDivisionNextShown) {
                this.equalDivisionNextShown = true;
                this.createNextButton(640, 675, 'Next', () => {
                    this.gameData.equalDivisionFinal.personC = this.equalDivisionCounts['Person C'];
                    this.gameData.equalDivisionFinal.personB = this.equalDivisionCounts['Person B'];
                    this.gameData.equalDivisionFinal.personA = this.equalDivisionCounts['Person A'];
                    this.showRedistributionGroupInterestQuestion('equal');
                });
            }
        });

        ;
    }
    createEqualDivisionFoodPieces(totalFood) {
        this.equalDivisionFoods = [];
        for (let i = 0; i < totalFood; i += 1) {
            const position = this.getCountingBlanketFoodPosition(i);
            const food = this.createFoodFruit(this.equalDivisionBlanket.x + position[0], this.equalDivisionBlanket.y + position[1]);
            food._portraitPositioned = this.phonePortrait;
            food.setDepth(10);
            food.assignedPerson = null;
            this.equalDivisionFoods.push(food);
            this.addQuestionObject(food);
        }
    }
    showPerCapitaQuestion() {
        this.enterRecordedScreen('showPerCapitaQuestion');
        this.clearQuestionScreen();
        this.addQuestionObject(this.add.rectangle(640, 360, 900, 450, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(230, 170, 'After dividing the food equally, how many people had at least 8 pieces?', {
            fontSize: '28px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 820 }
        }));
        let answers = [
            '0 people',
            '2 people',
            '3 people'
        ];
        if (Phaser.Math.Between(0, 1) === 1) answers.reverse();
        answers = this.getStableAnswerOrder('equalDivisionOutcomeChoice', answers);
        answers.forEach((label, index) => this.createAnswerButton(640, 365 + index * 80, label, 'equalDivisionOutcomeChoice'));

        ;
    }
    showRedistributionGroupInterestQuestion(block) {
        const equal = block === 'equal';
        const variableName = equal ? 'equalGroupInterestChoice' : 'partialGroupInterestChoice';
        this.enterRecordedScreen(
            equal ? 'equal_group_interest' : 'partial_group_interest',
            () => this.showRedistributionGroupInterestQuestion(block)
        );
        this.clearQuestionScreen();
        const fixedFood = this.getFixedFoodCounts();
        this.addQuestionObject(this.createStaticHumanAvatar(980, 115, 'Person C', 0.72, 13382451, fixedFood.personC));
        this.addQuestionObject(this.createStaticHumanAvatar(640, 115, 'Person B', 0.72, 3368652, fixedFood.personB));
        this.addQuestionObject(this.createStaticHumanAvatar(260, 115, 'Person A', 0.72, 3381606, fixedFood.personA));
        this.addQuestionObject(this.add.rectangle(640, 455, 1180, 320, 16777215).setStrokeStyle(4, 0));
        this.addQuestionObject(this.add.text(640, 350, 'If these were the only two options, which would be better for the group as a whole?', {
            fontSize: '27px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 1000 }
        }).setOrigin(0.5));
        const answers = this.getStableAnswerOrder(variableName, Phaser.Utils.Array.Shuffle([
            equal
                ? 'Divide the food equally among all three people.'
                : PARTIAL_RULE_LABEL,
            'Let each person keep the food they collected.'
        ]));
        this.createAnswerButton(640, 455, answers[0], variableName);
        this.createAnswerButton(640, 555, answers[1], variableName);
    }
    showGroupDistributionPreferenceQuestion() {
        this.enterRecordedScreen('showGroupDistributionPreferenceQuestion');
        this.clearQuestionScreen();
        const fixedFood = this.getFixedFoodCounts();
        this.addQuestionObject(this.createStaticHumanAvatar(980, 115, 'Person C', 0.72, 13382451, fixedFood.personC));
        this.addQuestionObject(this.createStaticHumanAvatar(640, 115, 'Person B', 0.72, 3368652, fixedFood.personB));
        this.addQuestionObject(this.createStaticHumanAvatar(260, 115, 'Person A', 0.72, 3381606, fixedFood.personA));
        this.addQuestionObject(this.add.rectangle(640, 440, 1180, 390, 16777215).setStrokeStyle(4, 0));
        this.addQuestionObject(this.add.text(640, 320, 'If these were the only two options, should the group divide the food equally among its members, or should each person keep the food they collected?', {
            fontSize: '27px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const answers = this.getStableAnswerOrder('groupDistributionPreference', Phaser.Utils.Array.Shuffle([
            'The group should divide the food equally among all members.',
            'Each member of the group should keep the food they collected.'
        ]));
        this.createAnswerButton(640, 470, answers[0], 'groupDistributionPreference');
        this.createAnswerButton(640, 575, answers[1], 'groupDistributionPreference');

        ;
    }
    createStaticHumanAvatar(x, y, label, scale, shirtColor, foodAmount = 0, showBasket = true, labelOffsetY = 135 * scale) {
        const person = this.add.container(x, y);
        const skinColor = 11893327;
        const hairColor = 7028509;
        const pantsColor = 3355443;
        person.foodCount = 0;
        person.add(this.add.rectangle(0, -18 * scale, 10 * scale, 14 * scale, skinColor));
        person.add(this.add.circle(0, -43 * scale, 24 * scale, skinColor));
        person.add(this.add.ellipse(0, -64 * scale, 46 * scale, 18 * scale, hairColor));
        person.add(this.add.ellipse(-17 * scale, -55 * scale, 12 * scale, 18 * scale, hairColor));
        person.add(this.add.ellipse(17 * scale, -55 * scale, 12 * scale, 18 * scale, hairColor));
        person.add(this.add.circle(-8 * scale, -43 * scale, 2.7 * scale, 0));
        person.add(this.add.circle(8 * scale, -43 * scale, 2.7 * scale, 0));
        person.add(this.add.rectangle(0, -35 * scale, 3 * scale, 9 * scale, 10181678));
        person.add(this.add.rectangle(0, -27 * scale, 12 * scale, 2 * scale, 0));
        person.add(this.add.rectangle(0, 8 * scale, 46 * scale, 64 * scale, shirtColor));
        person.add(this.add.rectangle(-32 * scale, 10 * scale, 10 * scale, 52 * scale, skinColor));
        person.add(showBasket ? this.createBasketHoldingArm(scale, skinColor) : this.add.rectangle(32 * scale, 10 * scale, 10 * scale, 52 * scale, skinColor));
        if (showBasket) {
            person.add(this.createBasket(this.getBasketAnchorX(scale), 31 * scale, this.getBasketScale(scale)));
            person.add(this.createBasketGrip(scale, skinColor));
            for (let i = 0; i < foodAmount; i += 1) {
                person.foodCount += 1;
                const position = person.foodCount - 1;
                const appleX = this.getBasketAnchorX(scale) + this.getBasketFoodOffset(position, scale, foodAmount).x;
                const appleY = 31 * scale + this.getBasketFoodOffset(position, scale, foodAmount).y;
                person.add(this.createFoodFruit(appleX, appleY, this.basketFruitScale(scale)));
            }
        }
        person.add(this.add.rectangle(-12 * scale, 71 * scale, 14 * scale, 48 * scale, pantsColor));
        person.add(this.add.rectangle(12 * scale, 71 * scale, 14 * scale, 48 * scale, pantsColor));
        person.add(this.add.text(0, labelOffsetY, label, {
            fontSize: this.phonePortrait ? '32px' : '26px',
            color: '#000000'
        }).setOrigin(0.5));
        if (showBasket) {
            const marker = this.createBasketThresholdMarker(x + this.getBasketAnchorX(scale), y + 31 * scale, this.getBasketScale(scale)).setDepth(21);
            if (this.phonePortrait) {
                marker.setPosition(this.portraitX(x) + this.getBasketAnchorX(scale), this.portraitY(y) + 31 * scale);
                marker._portraitPositioned = true;
            }
            this.addQuestionObject(marker);
        }
        return person;
    }
    showPartialRedistributionTask(restoreCompleted = false) {
        this.enterRecordedScreen('showPartialRedistributionTask');
        this.clearQuestionScreen();
        const fixedFood = this.getFixedFoodCounts();
        const roleLabels = [
            'Person C',
            'Person B',
            'Person A'
        ];
        const people = [
            {
                label: 'Person C',
                x: 1020,
                scale: 1.12,
                color: 13382451,
                foodAmount: fixedFood.personC
            },
            {
                label: 'Person B',
                x: 640,
                scale: 1.12,
                color: 3368652,
                foodAmount: fixedFood.personB
            },
            {
                label: 'Person A',
                x: 260,
                scale: 1.12,
                color: 3381606,
                foodAmount: fixedFood.personA
            }
        ];
        this.partialRedistributionCounts = {
            'Person C': fixedFood.personC,
            'Person B': fixedFood.personB,
            'Person A': fixedFood.personA
        };
        this.partialRedistributionFoods = [];
        this.partialRedistributionFoodsByPerson = {
            'Person C': [],
            'Person B': [],
            'Person A': []
        };
        this.partialRedistributionCompleted = false;
        this.partialRedistributionNextShown = false;
        this.partialRedistributionInstructionText = this.add.text(640, 65, 'Click the button below to see what happens when people with more than 8 pieces share some of their food.', {
            fontSize: '26px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 1050 }
        }).setOrigin(0.5);
        this.addQuestionObject(this.partialRedistributionInstructionText);
        const baselineY = 390;
        this.partialRedistributionBaselineY = baselineY;
        const basketPositions = {
            'Person C': {
                x: (this.phonePortrait ? this.portraitX(1020) : 1020) + this.getBasketAnchorX(1.12),
                y: (this.phonePortrait ? this.portraitY(baselineY) : baselineY) + 31 * 1.12,
                scale: 1.12
            },
            'Person B': {
                x: (this.phonePortrait ? this.portraitX(640) : 640) + this.getBasketAnchorX(1.12),
                y: (this.phonePortrait ? this.portraitY(baselineY) : baselineY) + 31 * 1.12,
                scale: 1.12
            },
            'Person A': {
                x: (this.phonePortrait ? this.portraitX(260) : 260) + this.getBasketAnchorX(1.12),
                y: (this.phonePortrait ? this.portraitY(baselineY) : baselineY) + 31 * 1.12,
                scale: 1.12
            }
        };
        const placeFood = (food, personLabel, pilePosition, total) => {
            const basket = basketPositions[personLabel];
            food.setScale(this.basketFruitScale(basket.scale));
            food.x = basket.x + this.getBasketFoodOffset(pilePosition, basket.scale, total).x;
            food.y = basket.y + this.getBasketFoodOffset(pilePosition, basket.scale, total).y;
            food.setDepth(20);
        };
        people.forEach(person => {
            this.addQuestionObject(this.createStaticHumanAvatar(person.x, baselineY, person.label, person.scale, person.color, 0));
            for (let i = 0; i < person.foodAmount; i += 1) {
                const food = this.createFoodFruit(0, 0);
                food._portraitPositioned = this.phonePortrait;
                food.assignedPerson = person.label;
                placeFood(food, person.label, i, person.foodAmount);
                this.partialRedistributionFoods.push(food);
                this.partialRedistributionFoodsByPerson[person.label].push(food);
                this.addQuestionObject(food);
            }
        });
        this.createSelfInterestActionButton(105, 675, 150, 'Reset', () => {
            this.showPartialRedistributionTask();
        }, 14540253, '#000000');
        const redistributionButton = this.add.rectangle(640, 675, 560, 64, 0);
        redistributionButton.setStrokeStyle(3, 0);
        redistributionButton.setInteractive({ useHandCursor: true });
        redistributionButton.setDepth(1000);
        const redistributionButtonText = this.add.text(640, 675, 'Redistribute to meet survival needs', {
            fontSize: this.phonePortrait ? '25px' : '20px',
            color: '#ffffff',
            align: 'center',
            wordWrap: { width: this.phonePortrait ? 520 : 560 }
        }).setOrigin(0.5);
        redistributionButtonText.setDepth(1001);
        this.addQuestionObject(redistributionButton);
        this.addQuestionObject(redistributionButtonText);
        redistributionButton.on('pointerdown', () => {
            if (this.partialRedistributionCompleted) {
                return;
            }
            const targetAllocation = this.buildSurplusOnlyPartialAllocation();
            const transferableFood = [];
            roleLabels.forEach((personLabel, index) => {
                const personFood = this.partialRedistributionFoodsByPerson[personLabel];
                while (personFood.length > targetAllocation[index]) {
                    transferableFood.push(personFood.pop());
                }
            });
            roleLabels.forEach((personLabel, index) => {
                const personFood = this.partialRedistributionFoodsByPerson[personLabel];
                while (personFood.length < targetAllocation[index]) {
                    const transferredFood = transferableFood.shift();
                    transferredFood.assignedPerson = personLabel;
                    personFood.push(transferredFood);
                }
            });
            roleLabels.forEach(personLabel => {
                this.partialRedistributionFoodsByPerson[personLabel].forEach((food, pilePosition) => {
                    food.assignedPerson = personLabel;
                    placeFood(food, personLabel, pilePosition, this.partialRedistributionFoodsByPerson[personLabel].length);
                });
            });
            this.partialRedistributionCounts = {
                'Person C': targetAllocation[0],
                'Person B': targetAllocation[1],
                'Person A': targetAllocation[2]
            };
            this.partialRedistributionCompleted = true;
            this.gameData.partialRedistributionShortcutUsed = true;
            redistributionButton.disableInteractive();
            redistributionButton.setVisible(false);
            redistributionButtonText.setVisible(false);
            this.partialRedistributionInstructionText.setText('Food above 8 pieces has been redistributed. \n \n The greatest possible number of people now have at least 8 pieces.');
            if (!this.partialRedistributionNextShown) {
                this.partialRedistributionNextShown = true;
                this.createNextButton(640, 675, 'Next', () => {
                    this.gameData.partialRedistributionFinal.personC = this.partialRedistributionCounts['Person C'];
                    this.gameData.partialRedistributionFinal.personB = this.partialRedistributionCounts['Person B'];
                    this.gameData.partialRedistributionFinal.personA = this.partialRedistributionCounts['Person A'];
                    this.gameData.partialRedistributionSurvivors = Object.values(this.partialRedistributionCounts).filter(count => count >= 8).length;
                    this.showRedistributionGroupInterestQuestion('partial');
                });
            }
        });
        if (restoreCompleted) redistributionButton.emit('pointerdown');

        ;
    }
    showPartialRedistributionPreferenceQuestion() {
        this.enterRecordedScreen('showPartialRedistributionPreferenceQuestion');
        this.clearQuestionScreen();
        const fixedFood = this.getFixedFoodCounts();
        this.addQuestionObject(this.createStaticHumanAvatar(980, 125, 'Person C', 0.72, 13382451, fixedFood.personC));
        this.addQuestionObject(this.createStaticHumanAvatar(640, 125, 'Person B', 0.72, 3368652, fixedFood.personB));
        this.addQuestionObject(this.createStaticHumanAvatar(260, 125, 'Person A', 0.72, 3381606, fixedFood.personA));
        this.addQuestionObject(this.add.rectangle(640, 455, 1080, 300, 16777215).setStrokeStyle(4, 0));
        this.addQuestionObject(this.add.text(640, 350, 'If these were the only two options, how should the group distribute the food?', {
            fontSize: '28px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 8
        }).setOrigin(0.5));
        const answers = this.getStableAnswerOrder('partialRedistributionPreference', Phaser.Utils.Array.Shuffle([
            PARTIAL_RULE_LABEL,
            'Let each person keep the food they collected.'
        ]));
        this.createAnswerButton(640, 455, answers[0], 'partialRedistributionPreference');
        this.createAnswerButton(640, 545, answers[1], 'partialRedistributionPreference');

        ;
    }
    showPersonalRedistributionQuestion() {
        this.enterRecordedScreen('showPersonalRedistributionQuestion');
        this.clearQuestionScreen();
        this.gameData.personalRedistributionSelected = {
            noRedistribution: false,
            equalRedistribution: false,
            partialRedistribution: false
        };
        this.personalRedistributionNextShown = false;
        this.personalRedistributionChecks = {};
        this.addQuestionObject(this.add.rectangle(640, 360, 1120, 520, 16777215).setStrokeStyle(4, 0));
        this.addQuestionObject(this.add.text(640, 150, 'Which approaches do you most support? Select all that apply.', {
            fontSize: '27px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const options = Phaser.Utils.Array.Shuffle([
            {
                label: 'Each member of the group should keep the food they collected.',
                key: 'noRedistribution'
            },
            {
                label: 'The group should divide the food equally among all members.',
                key: 'equalRedistribution'
            },
            {
                label: 'The group should redistribute the food so that the greatest possible number of people receive at least 8 pieces.',
                key: 'partialRedistribution'
            }
        ]);
        options.forEach((option, index) => {
            this.createPersonalRedistributionCheckboxButton(640, 290 + index * 105, option.label, option.key);
        });

        ;
    }
    createPersonalRedistributionCheckboxButton(centerX, centerY, label, key) {
        this.recordDisplayedAnswer('personalRedistributionSelected', key, label);
        const box = this.add.rectangle(centerX - 420, centerY, 34, 34, 16777215);
        box.setStrokeStyle(3, 0);
        box.setInteractive({ useHandCursor: true });
        const check = this.add.text(centerX - 420, centerY, '\u2713', {
            fontSize: '25px',
            color: '#000000',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        check.setVisible(false);
        this.personalRedistributionChecks[key] = check;
        const text = this.add.text(centerX - 375, centerY, label, {
            fontSize: '23px',
            color: '#000000',
            wordWrap: { width: 780 }
        }).setOrigin(0, 0.5);
        text.setInteractive({ useHandCursor: true });
        const toggle = () => {
            this.gameData.personalRedistributionSelected[key] = !this.gameData.personalRedistributionSelected[key];
            Object.entries(this.personalRedistributionChecks).forEach(([k, mark]) => mark.setVisible(this.gameData.personalRedistributionSelected[k]));
            const anySelected = this.gameData.personalRedistributionSelected.noRedistribution || this.gameData.personalRedistributionSelected.equalRedistribution || this.gameData.personalRedistributionSelected.partialRedistribution;
            if (anySelected) {
                if (!this.personalRedistributionNextShown) {
                    this.personalRedistributionNextShown = true;
                    this.createNextButton(640, 675, 'Next', () => {
                        this.showEconomicPrinciple();
                    });
                }
            } else {
                if (this.currentNextButton) {
                    this.currentNextButton.destroy();
                    this.currentNextButton = null;
                }
                if (this.currentNextText) {
                    this.currentNextText.destroy();
                    this.currentNextText = null;
                }
                this.personalRedistributionNextShown = false;
            }
        };
        box.on('pointerdown', toggle);
        text.on('pointerdown', toggle);
        this.addQuestionObject(box);
        this.addQuestionObject(check);
        this.addQuestionObject(text);
    }
    showSurvivalRedistributionQuestion() {
        this.enterRecordedScreen('showSurvivalRedistributionQuestion');
        this.clearQuestionScreen();
        this.gameData.survivalRedistributionSelected = {
            noRedistribution: false,
            equalRedistribution: false,
            partialRedistribution: false
        };
        /*
     * Preserve compatibility with existing
     * Google Sheets columns and scripts.
     */
        this.gameData.redistributionRulesSelected = this.gameData.survivalRedistributionSelected;
        this.survivalRedistributionNextShown = false;
        this.addQuestionObject(this.add.rectangle(640, 360, 1120, 520, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, 160, 'Which approaches would allow the most people to survive? Select all that apply.', {
            fontSize: '27px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const options = Phaser.Utils.Array.Shuffle([
            {
                label: 'Each member of the group should keep the food they collected.',
                key: 'noRedistribution'
            },
            {
                label: 'The group should divide the food equally among all members.',
                key: 'equalRedistribution'
            },
            {
                label: 'The group should redistribute the food so that the greatest possible number of people receive at least 8 pieces.',
                key: 'partialRedistribution'
            }
        ]);
        options.forEach((option, index) => {
            this.createCheckboxButton(640, 300 + index * 100, option.label, option.key);
        });

        ;
    }
    createCheckboxButton(centerX, centerY, label, key) {
        this.recordDisplayedAnswer('survivalRedistributionSelected', key, label);
        const box = this.add.rectangle(centerX - 420, centerY, 34, 34, 16777215);
        box.setStrokeStyle(3, 0);
        box.setInteractive({ useHandCursor: true });
        const check = this.add.text(centerX - 420, centerY, '\u2713', {
            fontSize: '25px',
            color: '#000000',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        check.setVisible(false);
        const text = this.add.text(centerX - 375, centerY, label, {
            fontSize: '23px',
            color: '#000000',
            wordWrap: { width: 780 }
        }).setOrigin(0, 0.5);
        text.setInteractive({ useHandCursor: true });
        const toggle = () => {
            this.gameData.survivalRedistributionSelected[key] = !this.gameData.survivalRedistributionSelected[key];
            this.gameData.redistributionRulesSelected = this.gameData.survivalRedistributionSelected;
            check.setVisible(this.gameData.survivalRedistributionSelected[key]);
            const anySelected = this.gameData.survivalRedistributionSelected.noRedistribution || this.gameData.survivalRedistributionSelected.equalRedistribution || this.gameData.survivalRedistributionSelected.partialRedistribution;
            if (anySelected) {
                if (!this.survivalRedistributionNextShown) {
                    this.survivalRedistributionNextShown = true;
                    this.createNextButton(640, 675, 'Next', () => {
                        this.showPersonalRedistributionQuestion();
                    });
                }
            } else {
                if (this.currentNextButton) {
                    this.currentNextButton.destroy();
                    this.currentNextButton = null;
                }
                if (this.currentNextText) {
                    this.currentNextText.destroy();
                    this.currentNextText = null;
                }
                this.survivalRedistributionNextShown = false;
            }
        };
        box.on('pointerdown', toggle);
        text.on('pointerdown', toggle);
        this.addQuestionObject(box);
        this.addQuestionObject(check);
        this.addQuestionObject(text);
    }
    showSocialContractQuestion() {
        this.enterRecordedScreen('showSocialContractQuestion');
        this.clearQuestionScreen();
        this.addQuestionObject(this.add.rectangle(640, 360, 1120, 500, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, 235, 'Should the group adopt a rule that guarantees each person enough food to survive, or not?', {
            fontSize: '27px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const answers = this.getStableAnswerOrder('socialContractGuarantee', Phaser.Utils.Array.Shuffle([
            'The group should adopt a rule that guarantees each person enough food to survive.',
            'The group should not adopt a rule that guarantees each person enough food to survive.'
        ]));
        this.createAnswerButton(640, 410, answers[0], 'socialContractGuarantee');
        this.createAnswerButton(640, 535, answers[1], 'socialContractGuarantee');

        ;
    }
    showEconomicPrinciple(index = 0) {
        const personDQuestions = ['personDShareChoice', 'personDEmpathyChoice'];
        if (!this.gameData.economicPrincipleOrder) {
            const principleBlocks = Phaser.Utils.Array.Shuffle([
                'personalVsGroupResponsibility', 'fairRuleChoice', 'foodPriorityChoice',
                'workBreakChoice', 'floodPreparationChoice',
                'cooperationCompetitionChoice'
            ]);
            const personDOrder = Phaser.Utils.Array.Shuffle([...personDQuestions]);
            this.gameData.economicPrincipleOrder = [...principleBlocks, ...personDOrder];
        }
        this.economicPrincipleIndex = index;
        const screens = {
            personalVsGroupResponsibility: () => this.showPersonalVsGroupResponsibilityQuestion(),
            fairRuleChoice: () => this.showFairRuleQuestion(),
            foodPriorityChoice: () => this.showFoodPriorityQuestion(),
            workBreakChoice: () => this.showWorkBreakQuestion(),
            floodPreparationChoice: () => this.showFloodPreparationQuestion(),
            personDShareChoice: () => this.showPersonDShareQuestion(),
            personDEmpathyChoice: () => this.showPersonDEmpathyQuestion(),
            cooperationCompetitionChoice: () => this.showCooperationCompetitionQuestion()
        };
        const key = this.gameData.economicPrincipleOrder[index];
        if (!key) { this.showSelfInterestAssignmentScreen(); return; }
        if (personDQuestions.includes(key) &&
            !personDQuestions.includes(this.gameData.economicPrincipleOrder[index - 1])) {
            this.showPersonDInstructionScreen(screens[key]);
        } else {
            screens[key]();
        }
    }
    showPersonalVsGroupResponsibilityQuestion() {
        this.enterRecordedScreen('showPersonalVsGroupResponsibilityQuestion');
        this.clearQuestionScreen();
        this.addQuestionObject(this.add.rectangle(640, 360, 1120, 500, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, 230, 'Who should have the main responsibility for meeting people’s food needs?', {
            fontSize: '25px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const answers = this.getStableAnswerOrder('personalVsGroupResponsibility', Phaser.Utils.Array.Shuffle([
            'The group should be responsible for everyone’s food needs.',
            'Each person should be responsible for their own food needs.'
        ]));
        this.createAnswerButton(640, 430, answers[0], 'personalVsGroupResponsibility');
        this.createAnswerButton(640, 550, answers[1], 'personalVsGroupResponsibility');

        ;
    }
    showFairRuleQuestion() {
        this.enterRecordedScreen('showFairRuleQuestion');
        this.clearQuestionScreen();
        this.addQuestionObject(this.add.rectangle(640, 360, 1120, 500, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, 230, 'Would it be fair for the group to have a rule requiring people with more food than they need to share with people who started with less, to help make up for the difference?', {
            fontSize: '29px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const answers = this.getStableAnswerOrder('fairRuleChoice', Phaser.Utils.Array.Shuffle([
            'Yes, the rule would be fair.',
            'No, the rule would not be fair.'
        ]));
        this.createAnswerButton(640, 410, answers[0], 'fairRuleChoice');
        this.createAnswerButton(640, 540, answers[1], 'fairRuleChoice');

        ;
    }
    showFoodPriorityQuestion() {
        this.enterRecordedScreen('showFoodPriorityQuestion');
        this.clearQuestionScreen();
        const fixedFood = this.getFixedFoodCounts();
        this.addQuestionObject(this.createStaticHumanAvatar(1000, 90, 'Person C', 0.74, 13382451, fixedFood.personC));
        this.addQuestionObject(this.createStaticHumanAvatar(640, 90, 'Person B', 0.74, 3368652, fixedFood.personB));
        this.addQuestionObject(this.createStaticHumanAvatar(280, 90, 'Person A', 0.74, 3381606, fixedFood.personA));
        this.addQuestionObject(this.add.rectangle(640, 435, 1120, this.phonePortrait ? 470 : 390, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, 310, 'Person A usually collects the least food and needs help to survive. Person C usually collects the most food and can contribute more to feeding the group. When deciding how to distribute food, whose interests should the group put first?', {
            fontSize: '24px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const answers = this.getStableAnswerOrder('foodPriorityChoice', Phaser.Utils.Array.Shuffle([
            'Person A',
            'Person C'
        ]));
        this.createAnswerButton(640, 445, answers[0], 'foodPriorityChoice');
        this.createAnswerButton(640, 545, answers[1], 'foodPriorityChoice');

        ;
    }
    showWorkBreakQuestion() {
        this.enterRecordedScreen('showWorkBreakQuestion');
        this.clearQuestionScreen();
        this.addQuestionObject(this.add.rectangle(640, this.phonePortrait ? 390 : 370, 1120, this.phonePortrait ? 500 : 410, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, 255, 'Should the group have a rule that lets people take a few days off from collecting food when they need to and still get enough food from the group to survive?', {
            fontSize: '27px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const answers = this.getStableAnswerOrder('workBreakChoice', Phaser.Utils.Array.Shuffle([
            'Yes, the group should have a rule that lets people take time off when they need it and still get enough food to survive.',
            'No, the group should not have a rule that lets people take time off when they need it and still get enough food to survive.'
        ]));
        // Preserve the historical saved values while recording the displayed labels.
        const savedAnswers = {
            'Yes, the group should have a rule that lets people take time off when they need it and still get enough food to survive.': 'Yes, the group should have a rule that guarantees enough food to survive when someone needs time off.',
            'No, the group should not have a rule that lets people take time off when they need it and still get enough food to survive.': 'No, the group should not have a rule that guarantees enough food to survive when someone needs time off.'
        };
        this.createAnswerButton(640, this.phonePortrait ? 410 : 380, answers[0], 'workBreakChoice', savedAnswers[answers[0]]);
        this.createAnswerButton(640, this.phonePortrait ? 565 : 495, answers[1], 'workBreakChoice', savedAnswers[answers[1]]);
    }
    createTiredHumanAvatar(x, y, label, scale, shirtColor) {
        const person = this.add.container(x, y);
        const skinColor = 11893327;
        const hairColor = 7028509;
        const pantsColor = 3355443;
        const sweatColor = 4891615;
        person.add(this.add.rectangle(0, -18 * scale, 10 * scale, 14 * scale, skinColor));
        person.add(this.add.circle(0, -43 * scale, 24 * scale, skinColor));
        person.add(this.add.ellipse(0, -64 * scale, 46 * scale, 18 * scale, hairColor));
        person.add(this.add.ellipse(-17 * scale, -55 * scale, 12 * scale, 18 * scale, hairColor));
        person.add(this.add.ellipse(17 * scale, -55 * scale, 12 * scale, 18 * scale, hairColor));
        person.add(this.add.rectangle(-8 * scale, -43 * scale, 12 * scale, 2 * scale, 0));
        person.add(this.add.rectangle(8 * scale, -43 * scale, 12 * scale, 2 * scale, 0));
        person.add(this.add.rectangle(0, -35 * scale, 3 * scale, 9 * scale, 10181678));
        person.add(this.add.arc(0, -24 * scale, 9 * scale, 200, 340, false, 0));
        person.add(this.add.circle(-9 * scale, -50 * scale, 3.2 * scale, sweatColor));
        person.add(this.add.circle(7 * scale, -59 * scale, 3 * scale, sweatColor));
        person.add(this.add.circle(-22 * scale, -38 * scale, 3.5 * scale, sweatColor));
        person.add(this.add.circle(18 * scale, -45 * scale, 2.8 * scale, sweatColor));
        person.add(this.add.rectangle(0, 8 * scale, 46 * scale, 64 * scale, shirtColor));
        person.add(this.add.rectangle(-34 * scale, 15 * scale, 10 * scale, 52 * scale, skinColor).setAngle(18));
        person.add(this.add.rectangle(34 * scale, 15 * scale, 10 * scale, 52 * scale, skinColor).setAngle(-18));
        person.add(this.add.rectangle(-12 * scale, 71 * scale, 14 * scale, 48 * scale, pantsColor));
        person.add(this.add.rectangle(12 * scale, 71 * scale, 14 * scale, 48 * scale, pantsColor));
        person.add(this.add.text(0, 135 * scale, label, {
            fontSize: '26px',
            color: '#000000'
        }).setOrigin(0.5));
        return person;
    }
    createTiredFace(x, y, scale) {
        const face = this.add.container(x, y);
        const skinColor = 11893327;
        const hairColor = 7028509;
        const sweatColor = 4891615;
        face.add(this.add.circle(0, 0, 48 * scale, skinColor));
        face.add(this.add.ellipse(0, -45 * scale, 90 * scale, 30 * scale, hairColor));
        face.add(this.add.ellipse(-34 * scale, -28 * scale, 22 * scale, 38 * scale, hairColor));
        face.add(this.add.ellipse(34 * scale, -28 * scale, 22 * scale, 38 * scale, hairColor));
        face.add(this.add.rectangle(-18 * scale, -5 * scale, 20 * scale, 3 * scale, 0));
        face.add(this.add.rectangle(18 * scale, -5 * scale, 20 * scale, 3 * scale, 0));
        face.add(this.add.rectangle(0, 10 * scale, 5 * scale, 16 * scale, 10181678));
        face.add(this.add.arc(0, 35 * scale, 18 * scale, 200, 340, false, 0));
        face.add(this.add.circle(-15 * scale, -30 * scale, 6 * scale, sweatColor));
        face.add(this.add.circle(-40 * scale, -6 * scale, 6 * scale, sweatColor));
        face.add(this.add.circle(-46 * scale, 10 * scale, 4.5 * scale, sweatColor));
        face.add(this.add.circle(40 * scale, -9 * scale, 6 * scale, sweatColor));
        face.add(this.add.circle(46 * scale, 20 * scale, 4.5 * scale, sweatColor));
        return face;
    }
    showFloodPreparationQuestion() {
        this.enterRecordedScreen('showFloodPreparationQuestion');
        this.clearQuestionScreen();
        this.addQuestionObject(this.createStaticHumanAvatar(470, 115, '', 0.68, 13382451, 0, false));
        this.addQuestionObject(this.createStaticHumanAvatar(640, 115, '', 0.68, 3368652, 0, false));
        this.addQuestionObject(this.createStaticHumanAvatar(810, 115, '', 0.68, 3381606, 0, false));
        this.addQuestionObject(this.add.rectangle(640, 425, 1120, this.phonePortrait ? 480 : 430, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, 315, 'Should the group spend its time collecting more food now or preparing for possible future disasters?', {
            fontSize: '29px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const answers = this.getStableAnswerOrder('floodPreparationChoice', Phaser.Utils.Array.Shuffle([
            'Collect more food now.',
            'Prepare for possible future disasters.'
        ]));
        this.createAnswerButton(640, 455, answers[0], 'floodPreparationChoice', answers[0] === 'Prepare for possible future disasters.' ? 'Prepare for future disasters.' : answers[0]);
        this.createAnswerButton(640, 555, answers[1], 'floodPreparationChoice', answers[1] === 'Prepare for possible future disasters.' ? 'Prepare for future disasters.' : answers[1]);
    }
    showPersonDInstructionScreen(nextQuestion = () => this.showPersonDShareQuestion()) {
        this.enterRecordedScreen('showPersonDInstructionScreen', () => this.showPersonDInstructionScreen(nextQuestion));
        this.clearQuestionScreen();
        this.addQuestionObject(this.add.rectangle(640, 360, 1120, 560, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, 165, 'A new person (Person D) wanders into the group\u2019s location and begs for food. The new person is peaceful and not threatening.', {
            fontSize: '27px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        if (this.phonePortrait) {
            // Spread the three group members across the available space while
            // leaving Person D separate. Their labels otherwise overlap on phones.
            [
                {x: 100, label: 'Person A', scale: 0.72, color: 3381606},
                {x: 235, label: 'Person B', scale: 0.72, color: 3368652},
                {x: 370, label: 'Person C', scale: 0.72, color: 13382451}
            ].forEach(({x, label, scale, color}) => {
                const person = this.createStaticHumanAvatar(x, 615, label, scale, color, 0, false, 107);
                person._portraitPositioned = true;
                person.list.find(child => child.type === 'Text').setFontSize(26);
                this.addQuestionObject(person);
            });
            this.drawSmallFire(400, 480, 0.75);
            const visitor = this.createPersonDOutstretchedAvatar(600, 615, 'Person D', 0.66, 9067076);
            visitor._portraitPositioned = true;
            const visitorLabel = visitor.list.find(child => child.type === 'Text');
            visitorLabel.setFontSize(26).setY(107);
            this.addQuestionObject(visitor);
        } else {
            this.addQuestionObject(this.createStaticHumanAvatar(535, 375, 'Person C', 0.72, 13382451, 0, false));
            this.addQuestionObject(this.createStaticHumanAvatar(395, 355, 'Person B', 0.72, 3368652, 0, false));
            this.drawSmallFire(395, 525, 0.75);
            this.addQuestionObject(this.createStaticHumanAvatar(240, 390, 'Person A', 0.72, 3381606, 0, false));
            this.addQuestionObject(this.createPersonDOutstretchedAvatar(1050, 355, 'Person D', 0.66, 9067076));
        }
        this.createNextButton(640, 675, 'Next', () => {
            nextQuestion();
        });
    }
    showPersonDShareQuestion() {
        this.enterRecordedScreen('showPersonDShareQuestion');
        this.clearQuestionScreen();
        this.addQuestionObject(this.createPersonDOutstretchedAvatar(640, 125, 'Person D', 0.82, 9067076));
        this.addQuestionObject(this.add.rectangle(640, 425, 1120, 300, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, 325, 'Should the members of the group share their food with Person D or ask Person D to get food elsewhere?', {
            fontSize: '27px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const shareOption = 'Share food with Person D, leaving less food for the group.';
        const elsewhereOption = 'Ask Person D to find food elsewhere, where Person D might not find enough food to survive.';
        const answers = this.getStableAnswerOrder('personDShareChoice', Phaser.Utils.Array.Shuffle([
            shareOption,
            elsewhereOption
        ]));
        const recordedValue = label => label === shareOption
            ? 'Members of the group should share their food with Person D.'
            : 'Members of the group should ask Person D to get food elsewhere.';
        this.createAnswerButton(640, 435, answers[0], 'personDShareChoice', recordedValue(answers[0]));
        this.createAnswerButton(640, 525, answers[1], 'personDShareChoice', recordedValue(answers[1]));

        ;
    }
    createPersonDOutstretchedAvatar(x, y, label, scale, shirtColor) {
        const person = this.add.container(x, y);
        const skinColor = 11893327;
        const hairColor = 7028509;
        const pantsColor = 3355443;
        person.add(this.add.rectangle(0, -18 * scale, 10 * scale, 14 * scale, skinColor));
        person.add(this.add.circle(0, -43 * scale, 24 * scale, skinColor));
        person.add(this.add.ellipse(0, -64 * scale, 46 * scale, 18 * scale, hairColor));
        person.add(this.add.ellipse(-17 * scale, -55 * scale, 12 * scale, 18 * scale, hairColor));
        person.add(this.add.ellipse(17 * scale, -55 * scale, 12 * scale, 18 * scale, hairColor));
        person.add(this.add.circle(-14 * scale, -43 * scale, 2.7 * scale, 0));
        person.add(this.add.circle(-2 * scale, -43 * scale, 2.7 * scale, 0));
        person.add(this.add.rectangle(-6 * scale, -35 * scale, 3 * scale, 9 * scale, 10181678));
        person.add(this.add.arc(-6 * scale, -25 * scale, 9 * scale, 20, 160, false, 0));
        person.add(this.add.rectangle(0, 8 * scale, 42 * scale, 60 * scale, shirtColor));
        person.add(this.add.rectangle(-42 * scale, -2 * scale, 58 * scale, 9 * scale, skinColor).setAngle(8));
        person.add(this.add.rectangle(30 * scale, 13 * scale, 9 * scale, 48 * scale, skinColor).setAngle(-12));
        person.add(this.add.rectangle(-12 * scale, 71 * scale, 13 * scale, 48 * scale, pantsColor));
        person.add(this.add.rectangle(12 * scale, 71 * scale, 13 * scale, 48 * scale, pantsColor));
        person.add(this.add.text(0, 130 * scale, label, {
            fontSize: '24px',
            color: '#000000'
        }).setOrigin(0.5));
        return person;
    }
    drawSmallFire(x, y, scale = 1) {
        this.addQuestionObject(this.add.rectangle(x, y + 35 * scale, 120 * scale, 16 * scale, 9132587)).setAngle(8);
        this.addQuestionObject(this.add.rectangle(x, y + 35 * scale, 120 * scale, 16 * scale, 9132587)).setAngle(-8);
        this.addQuestionObject(this.add.triangle(x, y, 0, 55 * scale, 28 * scale, -28 * scale, 56 * scale, 55 * scale, 16742912));
        this.addQuestionObject(this.add.triangle(x, y + 8 * scale, 0, 38 * scale, 19 * scale, -20 * scale, 38 * scale, 38 * scale, 16765514));
    }
    showPersonDEmpathyQuestion() {
        this.enterRecordedScreen('showPersonDEmpathyQuestion');
        this.clearQuestionScreen();
        this.addQuestionObject(this.createPersonDOutstretchedAvatar(640, 125, 'Person D', 0.82, 9067076));
        this.addQuestionObject(this.add.rectangle(640, 450, 1120, 350, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, 325, 'When deciding whether to give Person D food, which should weigh more heavily?', {
            fontSize: '26px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const answers = this.getStableAnswerOrder('personDEmpathyChoice', Phaser.Utils.Array.Shuffle([
            'Concern for Person D’s well-being.',
            'The food other group members would have to give up.'
        ]));
        this.createAnswerButton(640, 445, answers[0], 'personDEmpathyChoice');
        this.createAnswerButton(640, 540, answers[1], 'personDEmpathyChoice');

        ;
    }
    drawCooperationCompetitionPanel(x, y, cooperative) {
        const panel = this.add.rectangle(x, y, 500, 330, 16316664);
        panel.setStrokeStyle(3, 0);
        panel.setDepth(1);
        this.addQuestionObject(panel);
        if (cooperative) {
            this.addQuestionObject(this.createPanelAvatar(x - 85, y + 45, '', 0.72, 13382451, 'smile', 'right'));
            this.addQuestionObject(this.createPanelAvatar(x + 10, y + 45, '', 0.72, 3381606, 'smile', 'left'));
            this.addQuestionObject(this.createPanelAvatar(x + 135, y + 45, '', 0.72, 3368652, 'smile', 'down'));
            const handshake = this.add.circle(x - 35, y + 42, 5, 11893327);
            handshake.setDepth(20);
            this.addQuestionObject(handshake);
        } else {
            this.addQuestionObject(this.createPanelAvatar(x - 145, y + 45, '', 0.72, 3368652, 'scowl', 'down'));
            this.addQuestionObject(this.createPanelAvatar(x - 35, y + 45, '', 0.72, 13382451, 'scowl', 'right'));
            this.addQuestionObject(this.createPanelAvatar(x + 55, y + 45, '', 0.72, 3381606, 'scowl', 'left'));
            const food = this.createFoodFruit(x + 10, y + 42);
            food.setDepth(20);
            this.addQuestionObject(food);
        }
    }
    createPanelAvatar(x, y, label, scale, shirtColor, expression, armPose) {
        const person = this.add.container(x, y);
        person.setDepth(10);
        const skinColor = 11893327;
        const hairColor = 7028509;
        const pantsColor = 3355443;
        person.add(this.add.rectangle(0, -18 * scale, 10 * scale, 14 * scale, skinColor));
        person.add(this.add.circle(0, -43 * scale, 24 * scale, skinColor));
        person.add(this.add.ellipse(0, -64 * scale, 46 * scale, 18 * scale, hairColor));
        person.add(this.add.ellipse(-17 * scale, -55 * scale, 12 * scale, 18 * scale, hairColor));
        person.add(this.add.ellipse(17 * scale, -55 * scale, 12 * scale, 18 * scale, hairColor));
        person.add(this.add.circle(-8 * scale, -43 * scale, 2.7 * scale, 0));
        person.add(this.add.circle(8 * scale, -43 * scale, 2.7 * scale, 0));
        person.add(this.add.rectangle(0, -35 * scale, 3 * scale, 9 * scale, 10181678));
        if (expression === 'scowl') {
            person.add(this.add.rectangle(-8 * scale, -53 * scale, 13 * scale, 2 * scale, 0).setAngle(18));
            person.add(this.add.rectangle(8 * scale, -53 * scale, 13 * scale, 2 * scale, 0).setAngle(-18));
            const mouth = this.add.graphics();
            mouth.lineStyle(2, 0);
            mouth.beginPath();
            mouth.arc(0, -18 * scale, 9 * scale, Phaser.Math.DegToRad(200), Phaser.Math.DegToRad(340), true);
            mouth.strokePath();
            person.add(mouth);
        } else {
            const mouth = this.add.graphics();
            mouth.lineStyle(2, 0);
            mouth.beginPath();
            mouth.arc(0, -36 * scale, 10 * scale, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(160), false);
            mouth.strokePath();
            person.add(mouth);
        }
        person.add(this.add.rectangle(0, 8 * scale, 46 * scale, 64 * scale, shirtColor));
        if (armPose === 'right') {
            person.add(this.add.rectangle(-32 * scale, 10 * scale, 10 * scale, 52 * scale, skinColor));
            person.add(this.add.rectangle(38 * scale, -2 * scale, 58 * scale, 9 * scale, skinColor).setAngle(-7));
        } else if (armPose === 'left') {
            person.add(this.add.rectangle(32 * scale, 10 * scale, 10 * scale, 52 * scale, skinColor));
            person.add(this.add.rectangle(-38 * scale, -2 * scale, 58 * scale, 9 * scale, skinColor).setAngle(7));
        } else {
            person.add(this.add.rectangle(-32 * scale, 10 * scale, 10 * scale, 52 * scale, skinColor));
            person.add(this.add.rectangle(32 * scale, 10 * scale, 10 * scale, 52 * scale, skinColor));
        }
        person.add(this.add.rectangle(-12 * scale, 71 * scale, 14 * scale, 48 * scale, pantsColor));
        person.add(this.add.rectangle(12 * scale, 71 * scale, 14 * scale, 48 * scale, pantsColor));
        this.addQuestionObject(person);
        return person;
    }
    showCooperationCompetitionQuestion() {
        this.enterRecordedScreen('showCooperationCompetitionQuestion');
        this.clearQuestionScreen();
        const fixedFood = this.getFixedFoodCounts();
        this.addQuestionObject(this.createStaticHumanAvatar(1000, 115, 'Person C', 0.72, 13382451, fixedFood.personC));
        this.addQuestionObject(this.createStaticHumanAvatar(640, 115, 'Person B', 0.72, 3368652, fixedFood.personB));
        this.addQuestionObject(this.createStaticHumanAvatar(280, 115, 'Person A', 0.72, 3381606, fixedFood.personA));
        this.addQuestionObject(this.add.rectangle(640, 455, 1120, 360, 16777215)).setStrokeStyle(4, 0);
        this.addQuestionObject(this.add.text(640, this.phonePortrait ? 345 : 330, 'In this situation, when individuals in this group are trying to meet their food needs, should they rely more on cooperating or competing with one another?', {
            fontSize: '28px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 980 },
            lineSpacing: 6
        }).setOrigin(0.5));
        const answers = this.getStableAnswerOrder('cooperationCompetitionChoice', Phaser.Utils.Array.Shuffle([
            'People should rely more on competing with one another.',
            'People should rely more on cooperating with one another.'
        ]));
        this.createAnswerButton(640, 455, answers[0], 'cooperationCompetitionChoice');
        this.createAnswerButton(640, 560, answers[1], 'cooperationCompetitionChoice');

        ;
    }
    showSelfInterestAssignmentScreen() {
        this.gameData.respondentRole ||= this.assignSelfInterestPerson();
        this.gameData.selfInterestCondition = 'reveal';
        this.showRespondentRoleScreen();
    }
    showRespondentRoleScreen() {
        this.gameData.respondentRoleRevealed = true;
        const respondentRole = this.gameData.respondentRole;
        const fixedFood = this.getFixedFoodCounts();
        const respondentFood = {'Person C': fixedFood.personC, 'Person B': fixedFood.personB, 'Person A': fixedFood.personA}[respondentRole];
        this.showFoodPolicyTransition('Consider your food', `Start again with Persons A, B, and C.\n\nFor this task, imagine you are ${respondentRole}. You have ${respondentFood} ${respondentFood === 1 ? 'piece' : 'pieces'} of food.`, () => this.startSelfInterestAllocation(), 'Task 4', {
            before: 'Start again with Persons A, B, and C.',
            focus: `For this task, imagine you are ${respondentRole}.`,
            after: `You have ${respondentFood} ${respondentFood === 1 ? 'piece' : 'pieces'} of food.`
        });
    }
    drawSelfInterestStartingRoles(highlightedRole) {
        this.enterRecordedScreen(highlightedRole ? 'self_interest_role_reveal' : 'self_interest_neutral_intro');
        const fixedFood = this.getFixedFoodCounts();
        const roles = [
            {
                label: 'Person C',
                key: 'personC',
                x: 1020,
                scale: 0.76,
                shirtColor: 13382451
            },
            {
                label: 'Person B',
                key: 'personB',
                x: 640,
                scale: 0.76,
                shirtColor: 3368652
            },
            {
                label: 'Person A',
                key: 'personA',
                x: 260,
                scale: 0.76,
                shirtColor: 3381606
            }
        ];
        roles.forEach(role => {
            if (role.label === highlightedRole) {
                const outline = this.add.rectangle(role.x, 405, 270, 345, 16777215, 0);
                outline.setStrokeStyle(6, 1797946);
                this.addQuestionObject(outline);
            }
            this.addQuestionObject(this.createStaticHumanAvatar(role.x, 350, role.label, role.scale, role.shirtColor, fixedFood[role.key]));
        });
    }
    startSelfInterestAllocation(stage = 'final') {
        this.allocationStage = stage;
        const draft = stage === 'final' ? this.selfInterestDraft : null;
        this.allocationStartedAt = draft?.startedAt || Date.now();
        this.selfInterestMoveSize = draft?.moveSize || 1;
        const fixedFood = this.getFixedFoodCounts();
        this.selfInterestCounts = draft ? { ...draft.counts } : {
            'Person C': fixedFood.personC,
            'Person B': fixedFood.personB,
            'Person A': fixedFood.personA
        };
        this.selfInterestEqualApplied = draft?.equalApplied || false;
        this.selfInterestPartialApplied = draft?.partialApplied || false;
        this.selfInterestAllocationSource = draft?.source || 'starting_distribution';
        this.showSelfInterestAllocationTask();
    }
    showSelfInterestAllocationTask() {
        const allocationStage = this.allocationStage;
        this.enterRecordedScreen(allocationStage === 'initial' ? 'free_allocation' : 'self_interest_allocation',
            () => this.startSelfInterestAllocation(allocationStage));
        this.clearQuestionScreen();
        this.clearGameObjects();
        const fixedFood = this.getFixedFoodCounts();
        const isInitial = this.allocationStage === 'initial';
        const revealRole = !isInitial && this.gameData.respondentRoleRevealed ? this.gameData.respondentRole : null;
        const board = this.add.rectangle(640, 360, this.phonePortrait ? 708 : 1240, 700, 16777215).setStrokeStyle(3, 0);
        if (this.phonePortrait) {
            board.setScale(1, 16 / 9);
            board._portraitNativeSize = true;
        }
        this.addQuestionObject(board);
        const allocationTitle = this.add.text(640, 24, 'Arrange the food as you think best.', {
            fontSize: '29px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 1150 }
        }).setOrigin(0.5, 0);
        this.addQuestionObject(allocationTitle);
        if (this.phonePortrait && !isInitial) {
            // Keep the existing Back button clear while leaving the remaining board unchanged.
            allocationTitle.setWordWrapWidth(450);
            allocationTitle.setPosition(445, 24);
        }
        this.addQuestionObject(this.add.text(640, 70, 'Each person needs 8 pieces to survive today.', {
            fontSize: '20px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: this.phonePortrait ? 620 : 1120 }
        }).setOrigin(0.5, 0));
        this.selfInterestThresholdCountText = this.add.text(640, this.phonePortrait ? 112 : 99, '', {
            fontSize: '19px',
            color: '#333333',
            align: 'center',
            wordWrap: { width: this.phonePortrait ? 620 : 1050 }
        }).setOrigin(0.5, 0);
        this.addQuestionObject(this.selfInterestThresholdCountText);
        const statusLine = revealRole ? `Imagine you are ${ revealRole } (outlined in green).` : '';
        this.addQuestionObject(this.add.text(640, this.phonePortrait ? 147 : 125, statusLine, {
            fontSize: '24px',
            color: revealRole ? '#1b6f3a' : '#555555',
            align: 'center',
            wordWrap: { width: 1060 }
        }).setOrigin(0.5, 0));
        const roles = [
            {
                label: 'Person C',
                x: 1020,
                scale: 1.12,
                shirtColor: 13382451
            },
            {
                label: 'Person B',
                x: 640,
                scale: 1.12,
                shirtColor: 3368652
            },
            {
                label: 'Person A',
                x: 260,
                scale: 1.12,
                shirtColor: 3381606
            }
        ];
        this.selfInterestBaselineY = 290;
        this.selfInterestDropZones = {};
        this.selectedSelfInterestFood = null;
        this.input.dragDistanceThreshold = 6;
        this.selfInterestCountTexts = {};
        roles.forEach(role => {
            if (role.label === revealRole) {
                const outlineX = (this.phonePortrait ? this.portraitX(role.x) : role.x) + 28 * role.scale;
                const outlineY = (this.phonePortrait ? this.portraitY(this.selfInterestBaselineY) : this.selfInterestBaselineY) + 7.5 * role.scale;
                const outline = this.add.rectangle(outlineX, outlineY, 150 * role.scale, 195 * role.scale, 16777215, 0);
                outline._portraitPositioned = this.phonePortrait;
                outline.setStrokeStyle(6, 1797946);
                this.addQuestionObject(outline);
            }
            this.addQuestionObject(this.createStaticHumanAvatar(role.x, this.selfInterestBaselineY, role.label, role.scale, role.shirtColor, 0));
            // Keep the complete person and basket inside non-overlapping drop zones.
            const zoneWidth = this.phonePortrait ? 200 : 240;
            const zoneX = (this.phonePortrait ? this.portraitX(role.x) : role.x) + 42;
            const zoneY = this.phonePortrait ? this.portraitY(330) : 330;
            const dropZone = this.add.zone(zoneX, zoneY, zoneWidth, 330).setRectangleDropZone(zoneWidth, 330);
            dropZone._portraitPositioned = this.phonePortrait;
            dropZone.setInteractive({useHandCursor: true});
            dropZone.on('pointerup', () => {
                if (this.selectedSelfInterestFood && !this.selectedSelfInterestFood.wasDragged) {
                    if (this.selectedSelfInterestFood.assignedPerson !== role.label) {
                        this.moveSelfInterestFood(this.selectedSelfInterestFood, role.label);
                    }
                } else {
                    const source = this.selfInterestFoods?.find(food => food.assignedPerson === role.label);
                    if (source) {
                        this.clearSelfInterestFoodSelection();
                        this.selectedSelfInterestFood = source;
                        source.setStrokeStyle(5, 0x0066cc);
                    }
                }
            });
            this.selfInterestDropZones[role.label] = dropZone;
            this.addQuestionObject(dropZone);
            const countText = this.add.text(role.x, this.phonePortrait ? 420 : 510, '', {
                fontSize: '20px',
                color: '#000000'
            }).setOrigin(0.5);
            this.selfInterestCountTexts[role.label] = countText;
            this.addQuestionObject(countText);
        });
        this.selfInterestSummaryText = this.add.text(640, this.phonePortrait ? 470 : 555, '', {
            fontSize: '21px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 1050 }
        }).setOrigin(0.5);
        this.addQuestionObject(this.selfInterestSummaryText);
        this.selfInterestSummaryText.setText(this.getSelfInterestMoveInstruction());
        this.createSelfInterestMoveSizeControls();
        this.createSelfInterestFoodPieces();
        this.createSelfInterestActionButton(105, 675, 150, 'Reset', () => {
            this.applySelfInterestAllocation([
                fixedFood.personC,
                fixedFood.personB,
                fixedFood.personA
            ], 'starting_distribution');
        }, 14540253, '#000000');
        this.createSelfInterestActionButton(1070, 675, 270, 'Submit arrangement', () => {
            if (this.allocationStage === 'submitted') return;
            if (isInitial) {
                this.storeFreeAllocation();
                this.allocationStage = 'submitted';
                this.showRedistributionBlock();
            } else {
                this.storeSelfInterestAllocation();
                this.selfInterestDraft = {
                    counts: { ...this.selfInterestCounts },
                    moveSize: this.selfInterestMoveSize,
                    source: this.selfInterestAllocationSource,
                    equalApplied: this.selfInterestEqualApplied,
                    partialApplied: this.selfInterestPartialApplied,
                    startedAt: this.allocationStartedAt
                };
                this.allocationStage = 'submitted';
                this.showAssignedPositionComparison();
            }
        });

        ;
    }
    showAssignedPositionComparison() {
        this.enterRecordedScreen('showAssignedPositionComparison');
        this.clearQuestionScreen();
        this.clearGameObjects();
        const role = this.gameData.respondentRole;
        if (!['Person A', 'Person B', 'Person C'].includes(role)) {
            throw new Error('The assigned person is missing from the final comparison.');
        }
        const fixed = this.getFixedFoodCounts();
        const equalAmount = fixed.total / 3;
        const original = [fixed.personA, fixed.personB, fixed.personC];
        const options = [
            { code: 'original', label: 'Keep the food each person collected', amounts: original },
            { code: 'equal', label: 'Divide the food equally', amounts: [equalAmount, equalAmount, equalAmount] }
        ];
        const variableName = 'assignedPositionEqualVsOriginal';
        let labels = Phaser.Utils.Array.Shuffle(options.map(option => option.label));
        labels = this.getStableAnswerOrder(variableName, labels);
        const order = labels.map(label => options.find(option => option.label === label));
        this.gameData.assignedPositionEqualVsOriginalOrder = order.map(option => option.code);
        const addNative = object => {
            if (this.phonePortrait) object._portraitPositioned = true;
            return this.addQuestionObject(object);
        };
        const title = this.add.text(this.phonePortrait ? 445 : 640, this.phonePortrait ? 18 : 20,
            `You are ${role}. If these were the only two options, which would you choose?`, {
                fontSize: this.phonePortrait ? '29px' : '27px', color: '#000000', align: 'center',
                wordWrap: {width: this.phonePortrait ? 460 : 940}
            }).setOrigin(0.5, 0);
        addNative(title);
        addNative(this.add.text(this.phonePortrait ? 360 : 640, this.phonePortrait ? 145 : 118,
            'Each person needs 8 pieces to survive today.', {
                fontSize: this.phonePortrait ? '25px' : '21px', color: '#000000', align: 'center',
                wordWrap: {width: this.phonePortrait ? 650 : 1100}
            }).setOrigin(0.5));
        const people = [
            {label: 'Person A', color: 3381606},
            {label: 'Person B', color: 3368652},
            {label: 'Person C', color: 13382451}
        ];
        const cardWidth = this.phonePortrait ? 660 : 590;
        const cardHeight = this.phonePortrait ? 456 : 455;
        const cards = [];
        order.forEach((option, cardIndex) => {
            const x = this.phonePortrait ? 360 : (cardIndex === 0 ? 325 : 955);
            const y = this.phonePortrait ? (cardIndex === 0 ? 410 : 900) : 405;
            const card = this.add.rectangle(x, y, cardWidth, cardHeight, 0xffffff)
                .setStrokeStyle(this.gameData[variableName] === option.code ? 5 : 2, this.gameData[variableName] === option.code ? 0x0066cc : 0x263238)
                .setInteractive({useHandCursor: true});
            addNative(card);
            cards.push(card);
            this.recordDisplayedAnswer(variableName, option.code, option.label);
            addNative(this.add.text(x, y - cardHeight / 2 + 27, option.label, {
                fontSize: this.phonePortrait ? '28px' : '23px', color: '#000000', align: 'center',
                wordWrap: {width: cardWidth - 40}
            }).setOrigin(0.5, 0));
            const avatarY = y - 25;
            const offset = this.phonePortrait ? 195 : 180;
            people.forEach((person, index) => {
                const px = x + (index - 1) * offset;
                if (person.label === role) {
                    // This outline identifies the assigned person, not an answer.
                    // It is deliberately noninteractive so the whole card remains clickable.
                    const highlight = this.add.rectangle(
                        px + 24, avatarY + 5, 144, this.phonePortrait ? 190 : 180,
                        0xffffff, 0
                    ).setStrokeStyle(4, 0x166534).setName('assignedPositionHighlight');
                    addNative(highlight);
                    addNative(this.add.text(px, avatarY - 103, 'YOU', {
                        fontSize: this.phonePortrait ? '26px' : '20px', color: '#166534'
                    }).setOrigin(0.5));
                }
                // Reuse the task's familiar person, basket, fruit and eight-piece line.
                // Scale the whole illustration, so baskets remain proportional.
                const avatar = this.createStaticHumanAvatar(px, avatarY, person.label, 1, person.color, 0, false);
                avatar.removeAt(11, true);
                avatar.addAt(this.createBasketHoldingArm(1, 11893327), 11);
                const basketX = this.getBasketAnchorX(1);
                const basketScale = this.getBasketScale(1);
                avatar.add(this.createBasket(basketX, 31, basketScale));
                avatar.add(this.createBasketGrip(1, 11893327));
                for (let fruit = 0; fruit < option.amounts[index]; fruit += 1) {
                    const p = this.getBasketFoodOffset(fruit, 1, option.amounts[index]);
                    avatar.add(this.createFoodFruit(basketX + p.x, 31 + p.y, this.basketFruitScale(1)));
                }
                avatar.add(this.createBasketThresholdMarker(basketX, 31, basketScale));
                avatar.setScale(this.phonePortrait ? 0.9 : 0.8);
                addNative(avatar);
                const amount = option.amounts[index];
                addNative(this.add.text(px, avatarY + (this.phonePortrait ? 153 : 137),
                    `${amount} ${amount === 1 ? 'piece' : 'pieces'}`, {
                        fontSize: this.phonePortrait ? '25px' : '20px', color: '#000000'
                    }).setOrigin(0.5));
            });
            addNative(this.add.text(x, y + cardHeight / 2 - 30, 'Select this option', {
                fontSize: this.phonePortrait ? '25px' : '20px', color: '#263238'
            }).setOrigin(0.5));
            card.on('pointerdown', () => {
                cards.forEach(button => button.disableInteractive());
                this.gameData[variableName] = option.code;
                this.showManipulationCheck();
            });
        });
    }
    getSelfInterestMoveInstruction() {
        return 'Drag a piece, or tap it and then a person. Choose 1, 2, or 4 pieces to move at a time.';
    }
    createSelfInterestMoveSizeControls() {
        this.addQuestionObject(this.add.text(640, this.phonePortrait ? 520 : 612, 'Pieces per move', {
            fontSize: '17px',
            color: '#000000'
        }).setOrigin(0.5));
        const controls = [];
        [1, 2, 4].forEach((size, index) => {
            const active = size === this.selfInterestMoveSize;
            const x = this.phonePortrait ? 420 + index * 220 : 560 + index * 80;
            const button = this.add.rectangle(x, this.phonePortrait ? 565 : 645,
                this.phonePortrait ? 100 : 70, this.phonePortrait ? 88 : 42,
                active ? 0x0066cc : 0xe6eaee);
            button.setStrokeStyle(2, 0);
            button.setInteractive({ useHandCursor: true });
            button.setDepth(1000);
            const label = this.add.text(x, this.phonePortrait ? 565 : 645, String(size), {
                fontSize: '22px',
                color: active ? '#ffffff' : '#000000'
            }).setOrigin(0.5);
            label.setInteractive({ useHandCursor: true });
            label.setDepth(1001);
            this.addQuestionObject(button);
            this.addQuestionObject(label);
            controls.push({ size, button, label });
            const selectSize = () => {
                this.selfInterestMoveSize = size;
                controls.forEach(control => {
                    const selected = control.size === size;
                    control.button.setFillStyle(selected ? 0x0066cc : 0xe6eaee);
                    control.label.setColor(selected ? '#ffffff' : '#000000');
                });
                this.clearSelfInterestFoodSelection();
            };
            button.on('pointerdown', selectSize);
            label.on('pointerdown', selectSize);
        });
    }
    createSelfInterestFoodPieces() {
        const roles = [
            {
                label: 'Person C',
                amount: this.selfInterestCounts['Person C']
            },
            {
                label: 'Person B',
                amount: this.selfInterestCounts['Person B']
            },
            {
                label: 'Person A',
                amount: this.selfInterestCounts['Person A']
            }
        ];
        this.selfInterestFoods = [];
        roles.forEach(role => {
            for (let index = 0; index < role.amount; index += 1) {
                const food = this.createFoodFruit(0, 0);
                food._portraitPositioned = this.phonePortrait;
                food.setInteractive({hitArea: new Phaser.Geom.Circle(6, 8, 49), hitAreaCallback: Phaser.Geom.Circle.Contains, useHandCursor: true});
                food.setDepth(20);
                food.assignedPerson = role.label;
                this.input.setDraggable(food);
                food.on('pointerdown', () => { food.wasDragged = false; });
                food.on('pointerup', () => {
                    if (food.wasDragged) return;
                    if (this.selectedSelfInterestFood && this.selectedSelfInterestFood !== food && this.selectedSelfInterestFood.assignedPerson !== food.assignedPerson) {
                        this.moveSelfInterestFood(this.selectedSelfInterestFood, food.assignedPerson);
                    } else {
                        this.clearSelfInterestFoodSelection();
                        this.selectedSelfInterestFood = food;
                        food.setStrokeStyle(5, 0x0066cc);
                        this.selfInterestSummaryText.setText(this.getSelfInterestMoveInstruction());
                    }
                });
                food.on('dragstart', () => {
                    this.clearSelfInterestFoodSelection();
                    food.wasDragged = true;
                    food.dragGroup = this.getSelfInterestMoveGroup(food);
                    food.dragGroup.forEach((piece, index) => piece.setDepth(100 + index));
                });
                food.on('drag', (pointer, dragX, dragY) => {
                    const offsets = [[0, 0], [16, 0], [0, 16], [16, 16]];
                    (food.dragGroup || [food]).forEach((piece, index) => {
                        piece.x = dragX + offsets[index][0];
                        piece.y = dragY + offsets[index][1];
                    });
                });
                food.on('dragend', pointer => {
                    const draggedGroup = food.dragGroup || [food];
                    let destination = null;
                    // The pointer can be offset from the fruit center because
                    // its hit target is generous. Resolve the release itself.
                    const release = pointer.positionToCamera(this.cameras.main);
                    Object.keys(this.selfInterestDropZones).forEach(roleLabel => {
                        const bounds = this.selfInterestDropZones[roleLabel].getBounds();
                        if (Phaser.Geom.Rectangle.Contains(bounds, release.x, release.y)) {
                            destination = roleLabel;
                        }
                    });
                    this.moveSelfInterestFood(food, destination);
                    draggedGroup.forEach(piece => piece.setDepth(20));
                    food.dragGroup = null;
                });
                this.selfInterestFoods.push(food);
                this.addQuestionObject(food);
            }
        });
        this.refreshSelfInterestFoodPositions();
    }
    clearSelfInterestFoodSelection() {
        if (this.selectedSelfInterestFood) this.selectedSelfInterestFood.setStrokeStyle(1.25, 0);
        this.selectedSelfInterestFood = null;
        this.selfInterestSummaryText.setText(this.getSelfInterestMoveInstruction());
    }
    getSelfInterestMoveGroup(food) {
        const source = food.assignedPerson;
        const amount = Math.min(this.selfInterestMoveSize || 1, this.selfInterestCounts[source]);
        return [
            food,
            ...this.selfInterestFoods.filter(piece => piece !== food && piece.assignedPerson === source)
        ].slice(0, amount);
    }
    moveSelfInterestFood(food, destination) {
        if (destination && destination !== food.assignedPerson) {
            const source = food.assignedPerson;
            const group = this.getSelfInterestMoveGroup(food);
            group.forEach(piece => { piece.assignedPerson = destination; });
            this.selfInterestCounts[source] -= group.length;
            this.selfInterestCounts[destination] += group.length;
            this.selfInterestEqualApplied = false;
            this.selfInterestPartialApplied = false;
            this.selfInterestAllocationSource = 'manual';
        }
        this.clearSelfInterestFoodSelection();
        this.refreshSelfInterestFoodPositions();
    }
    refreshSelfInterestFoodPositions() {
        const basketPositions = {
            'Person C': {
                x: (this.phonePortrait ? this.portraitX(1020) : 1020) + this.getBasketAnchorX(1.12),
                y: (this.phonePortrait ? this.portraitY(this.selfInterestBaselineY) : this.selfInterestBaselineY) + 31 * 1.12,
                scale: 1.12
            },
            'Person B': {
                x: (this.phonePortrait ? this.portraitX(640) : 640) + this.getBasketAnchorX(1.12),
                y: (this.phonePortrait ? this.portraitY(this.selfInterestBaselineY) : this.selfInterestBaselineY) + 31 * 1.12,
                scale: 1.12
            },
            'Person A': {
                x: (this.phonePortrait ? this.portraitX(260) : 260) + this.getBasketAnchorX(1.12),
                y: (this.phonePortrait ? this.portraitY(this.selfInterestBaselineY) : this.selfInterestBaselineY) + 31 * 1.12,
                scale: 1.12
            }
        };
        const pileCounts = {
            'Person C': 0,
            'Person B': 0,
            'Person A': 0
        };
        this.selfInterestFoods.forEach(food => {
            const roleLabel = food.assignedPerson;
            const pilePosition = pileCounts[roleLabel];
            const basket = basketPositions[roleLabel];
            pileCounts[roleLabel] += 1;
            food.setScale(this.basketFruitScale(basket.scale));
            food.x = basket.x + this.getBasketFoodOffset(pilePosition, basket.scale, this.selfInterestCounts[roleLabel]).x;
            food.y = basket.y + this.getBasketFoodOffset(pilePosition, basket.scale, this.selfInterestCounts[roleLabel]).y;
        });
        Object.keys(this.selfInterestCountTexts).forEach(roleLabel => {
            const amount = this.selfInterestCounts[roleLabel];
            this.selfInterestCountTexts[roleLabel].setText(`${ amount } ${ amount === 1 ? 'piece' : 'pieces' }`);
        });
        const atThreshold = Object.values(this.selfInterestCounts).filter(amount => amount >= 8).length;
        this.selfInterestThresholdCountText.setText(`${atThreshold} of 3 have at least 8 pieces.`);
    }
    applySelfInterestAllocation(allocation, source) {
        this.clearSelfInterestFoodSelection();
        const totalAssigned = allocation.reduce((sum, amount) => sum + amount, 0);
        if (totalAssigned !== this.selfInterestFoods.length || allocation.some(amount => !Number.isInteger(amount) || amount < 0)) {
            throw new Error('Invalid self-interest allocation preset.');
        }
        const roleLabels = [
            'Person C',
            'Person B',
            'Person A'
        ];
        let foodIndex = 0;
        roleLabels.forEach((roleLabel, roleIndex) => {
            this.selfInterestCounts[roleLabel] = allocation[roleIndex];
            for (let count = 0; count < allocation[roleIndex]; count += 1) {
                this.selfInterestFoods[foodIndex].assignedPerson = roleLabel;
                foodIndex += 1;
            }
        });
        this.selfInterestAllocationSource = source;
        this.selfInterestEqualApplied = source === 'equal_button';
        this.selfInterestPartialApplied = source === 'partial_button';
        this.refreshSelfInterestFoodPositions();
    }
    buildSelfInterestPartialAllocation() {
        return this.buildSurplusOnlyPartialAllocation();
    }
    createSelfInterestActionButton(centerX, centerY, width, label, callback, fillColor = 0, textColor = '#ffffff') {
        if (this.phonePortrait) {
            if (label === 'Reset' && (this.activeTimingScreen === 'showPartialRedistributionTask' ||
                this.activeTimingScreen === 'showEqualDivisionTask')) {
                centerX = 640;
                centerY = 605;
                width = 230;
            } else if (label === 'Reset') {
                centerX = 245;
                centerY = 630;
                width = 190;
            } else {
                centerX = 920;
                centerY = 630;
                width = 310;
            }
        }
        const button = this.add.rectangle(centerX, centerY, width, 52, fillColor);
        button.setStrokeStyle(2, 0);
        button.setInteractive({ useHandCursor: true });
        button.setDepth(1000);
        const text = this.add.text(centerX, centerY, label, {
            fontSize: '18px',
            color: textColor,
            align: 'center',
            wordWrap: { width: width - 18 }
        }).setOrigin(0.5);
        text.setInteractive({ useHandCursor: true });
        text.setDepth(1001);
        this.addQuestionObject(button);
        this.addQuestionObject(text);
        button.on('pointerdown', callback);
        text.on('pointerdown', callback);
    }
    storeSelfInterestAllocation() {
        const fixedFood = this.getFixedFoodCounts();
        const startingAllocation = [
            fixedFood.personC,
            fixedFood.personB,
            fixedFood.personA
        ];
        const finalAllocation = [
            this.selfInterestCounts['Person C'],
            this.selfInterestCounts['Person B'],
            this.selfInterestCounts['Person A']
        ];
        const survivors = finalAllocation.filter(amount => amount >= 8).length;
        const totalMoved = finalAllocation.reduce((sum, amount, index) => sum + Math.abs(amount - startingAllocation[index]), 0) / 2;
        this.gameData.selfInterestAllocationFinal = {
            personC: finalAllocation[0],
            personB: finalAllocation[1],
            personA: finalAllocation[2]
        };
        this.gameData.selfInterestAllocationSurvivors = survivors;
        this.gameData.selfInterestAllocationGini = this.calculateAllocationGini(finalAllocation);
        this.gameData.selfInterestAllocationClassification = this.classifySelfInterestAllocation(finalAllocation, startingAllocation);
        this.gameData.selfInterestAllocationTotalMoved = totalMoved;
        this.gameData.selfInterestAllocationMethod = this.selfInterestAllocationSource;
        this.gameData.selfInterestEqualButtonUsed = this.selfInterestEqualApplied;
        this.gameData.selfInterestPartialButtonUsed = this.selfInterestPartialApplied;
        const roleIndex = {
            'Person C': 0,
            'Person B': 1,
            'Person A': 2
        }[this.gameData.respondentRole];
        if (Number.isInteger(roleIndex)) {
            this.gameData.selfInterestOwnStartingFood = startingAllocation[roleIndex];
            this.gameData.selfInterestOwnFinalFood = finalAllocation[roleIndex];
            this.gameData.selfInterestOwnChange = finalAllocation[roleIndex] - startingAllocation[roleIndex];
        }
    }
    classifySelfInterestAllocation(finalAllocation, startingAllocation) {
        const allocationsMatch = (left, right) => left.every((amount, index) => amount === right[index]);
        if (allocationsMatch(finalAllocation, startingAllocation)) {
            return 'starting_distribution';
        }
        if (finalAllocation.every(amount => amount === finalAllocation[0])) {
            return 'equal_distribution';
        }
        if (allocationsMatch(finalAllocation, this.buildSelfInterestPartialAllocation())) {
            return 'acquisition_priority_maximum_survival';
        }
        const maximumSurvivors = Math.min(finalAllocation.length, Math.floor(finalAllocation.reduce((sum, amount) => sum + amount, 0) / 8));
        const survivors = finalAllocation.filter(amount => amount >= 8).length;
        if (survivors === maximumSurvivors) {
            return 'other_maximum_survival';
        }
        return 'other_distribution';
    }
    calculateAllocationGini(values) {
        const total = values.reduce((sum, amount) => sum + amount, 0);
        if (values.length === 0 || total === 0) {
            return 0;
        }
        let absoluteDifferenceSum = 0;
        values.forEach(left => {
            values.forEach(right => {
                absoluteDifferenceSum += Math.abs(left - right);
            });
        });
        return Number((absoluteDifferenceSum / (2 * values.length * total)).toFixed(4));
    }
    buildQualtricsBackupSummary() {
        const essential = [
            'gameId', 'qualtricsId', 'condition', 'gameVersion',
            'respondentRole', 'assignedPositionEqualVsOriginal', 'assignedPositionEqualVsOriginalOrder',
            'gameStartTime', 'gameEndTime',
            'totalDurationMs', 'submissionId', 'saveStatus', 'saveAcknowledged', 'saveConfirmationSource',
            'sessionBackupStored', 'thresholdCheckChoice', 'thresholdCheckPassed', 'survivalCheck',
            'redistributionFeasibility', 'manipulationCheckChoice', 'manipulationCheckPassed',
            'equalGroupInterestChoice', 'partialGroupInterestChoice', 'groupDistributionPreference',
            'partialRedistributionPreference', 'socialContractGuarantee', 'personalVsGroupResponsibility',
            'fairRuleChoice', 'foodPriorityChoice', 'workBreakChoice', 'floodPreparationChoice',
            'personDShareChoice', 'personDEmpathyChoice', 'cooperationCompetitionChoice',
            'respondentDecile', 'respondentRoleRevealed', 'selfInterestRoleAssignmentSource',
            'selfInterestCondition', 'selfInterestConditionIssue', 'freeAllocationFinal', 'freeAllocationGini', 'freeAllocationSurvivors',
            'freeAllocationTotalMoved', 'freeAllocationDurationMs', 'equalDivisionFinal',
            'equalDivisionOutcomeChoice', 'equalDivisionOutcomePassed', 'partialRedistributionFinal',
            'partialRedistributionSurvivors', 'selfInterestAllocationFinal', 'selfInterestAllocationSurvivors',
            'selfInterestAllocationGini', 'selfInterestAllocationClassification', 'selfInterestAllocationMethod',
            'selfInterestAllocationTotalMoved', 'selfInterestOwnStartingFood', 'selfInterestOwnFinalFood',
            'selfInterestOwnChange', 'selfInterestEqualButtonUsed', 'selfInterestPartialButtonUsed',
            'redistributionTaskOrder', 'redistributionBlocksCompleted',
            'economicPrincipleOrder'
        ];
        const optional = ['answerChoiceOrders', 'screenTimings', 'answerChoiceOrderHistory'];
        const summary = {};
        const omitted = [];
        for (const key of essential.concat(optional)) {
            if (this.gameData[key] === undefined) continue;
            summary[key] = this.gameData[key];
            if (new Blob([JSON.stringify(summary)]).size > 19000) {
                delete summary[key];
                omitted.push(key);
            }
        }
        if (omitted.length) summary.backupOmitted = omitted;
        return summary;
    }
    notifyQualtricsComplete(saveStatus, duplicateScope = null) {
        const message = {
            type: 'survival-game-complete',
            gameId: this.gameData.gameId,
            qualtricsId: this.gameData.qualtricsId,
            saveStatus: saveStatus,
            summary: saveStatus === 'duplicate_response'
                ? {submissionId: this.gameData.submissionId} : this.buildQualtricsBackupSummary()
        };
        if (saveStatus === 'duplicate_response') message.duplicateScope = duplicateScope;
        try { this.survivalLatestRelayPromise = this.queueSurvivalBackupRelay(message); }
        catch (error) {
            this.survivalLatestRelayPromise = Promise.resolve(false);
            console.warn('The optional survey backup relay was unavailable.');
        }
        if (!this.qualtricsParentOrigin || !window.opener || window.opener.closed) {
            console.warn('The survey window is unavailable for the task backup message.');
            return false;
        }
        try {
            window.opener.postMessage(message, this.qualtricsParentOrigin);
            this.gameData.completionMessageSent = true;
            return true;
        } catch (error) {
            console.warn('The task backup could not be sent to the survey window.');
            return false;
        }
    }
    createSubmissionId() {
        let randomPart = '';
        if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
            const values = new Uint32Array(4);
            window.crypto.getRandomValues(values);
            randomPart = Array.from(values, n => n.toString(16).padStart(8, '0')).join('');
        } else {
            randomPart = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
        }
        return `survival_${Date.now()}_${randomPart}`;
    }
    checkServerSaveStatus(url, payloadDigest) {
        return new Promise((resolve, reject) => {
            const callback = `survivalStatus_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
            const script = document.createElement('script');
            let settled = false;
            const finish = (error, saved) => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                delete window[callback];
                script.remove();
                if (error) reject(error); else resolve(saved);
            };
            const timer = setTimeout(() => finish(new Error('Save status timed out.')), 8000);
            window[callback] = result => {
                if (!result || result.ok !== true) finish(new Error('Save status was unavailable.'));
                else if (result.duplicate === true &&
                    String(result.qualtricsId) === String(this.gameData.qualtricsId) &&
                    ['response', 'participant'].includes(result.duplicateScope)) {
                    const duplicate = new Error('This survey response already has a completed task.');
                    duplicate.code = 'duplicate_response';
                    duplicate.scope = result.duplicateScope;
                    finish(duplicate);
                } else finish(null, result.saved === true);
            };
            script.onerror = () => finish(new Error('Save status could not be checked.'));
            const params = new URLSearchParams({
                action: 'status', callback: callback, submissionId: this.gameData.submissionId,
                gameId: this.gameData.gameId, qualtricsId: this.gameData.qualtricsId,
                payloadDigest: payloadDigest
            });
            script.src = `${url}?${params.toString()}`;
            document.head.appendChild(script);
        });
    }
    async saveGameDataToGoogleSheets(serializedPayload) {
        const url = 'https://script.google.com/macros/s/AKfycbzd6bRGpnjN0vrM1ZTUNd640ecyPM-wCAFYojwogNJbUJ-2qlbaqaUica4moWKokAF-/exec';
        let payloadDigest = null;
        if (window.crypto && window.crypto.subtle && typeof TextEncoder === 'function') {
            try {
                const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(serializedPayload));
                payloadDigest = Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
            } catch (error) {
                console.warn('A backup save-status check will not be available:', error);
            }
        }
        let lastError = null;
        for (let attempt = 0; attempt < 2; attempt += 1) {
            try {
                const controller = new AbortController();
                const timeout = setTimeout(() => controller.abort(), 15000);
                let acknowledgement;
                try {
                    const response = await fetch(url, {
                        method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store',
                        headers: {'Content-Type': 'text/plain;charset=utf-8'},
                        body: serializedPayload, signal: controller.signal
                    });
                    if (!response.ok) throw new Error(`Save server returned ${response.status}.`);
                    acknowledgement = await response.json();
                    if (acknowledgement?.ok === false && acknowledgement.errorCode === 'duplicate_response' &&
                        String(acknowledgement.qualtricsId) === String(this.gameData.qualtricsId) &&
                        ['response', 'participant'].includes(acknowledgement.duplicateScope)) {
                        const duplicate = new Error('This survey response already has a completed task.');
                        duplicate.code = 'duplicate_response';
                        duplicate.scope = acknowledgement.duplicateScope;
                        throw duplicate;
                    }
                } finally {
                    clearTimeout(timeout);
                }
                if (!acknowledgement || acknowledgement.ok !== true ||
                    String(acknowledgement.submissionId) !== String(this.gameData.submissionId) ||
                    String(acknowledgement.gameId) !== String(this.gameData.gameId) ||
                    String(acknowledgement.qualtricsId) !== String(this.gameData.qualtricsId) ||
                    String(acknowledgement.condition) !== String(this.gameData.condition) ||
                    (payloadDigest && acknowledgement.payloadDigest !== payloadDigest)) {
                    throw new Error('The server did not confirm this submission.');
                }
                return 'response';
            } catch (error) {
                if (error?.code === 'duplicate_response') throw error;
                lastError = error;
                try {
                    if (payloadDigest && await this.checkServerSaveStatus(url, payloadDigest)) return 'status';
                } catch (statusError) {
                    if (statusError?.code === 'duplicate_response') throw statusError;
                    console.warn('Could not check save status:', statusError);
                }
            }
        }
        throw lastError || new Error('The task save could not be confirmed.');
    }
    showFinalGameScreen() {
        if (this.hasDifferentParticipantCompletion()) {
            this.showPreviouslyCompletedParticipantScreen();
            return;
        }
        if (this.hasConfirmedGameCompletion()) {
            this.showAlreadyCompletedScreen();
            return;
        }
        this.finishScreenTiming();
        this.disableBackNavigation = true;
        this.clearQuestionScreen();
        this.gameData.gameEndTime = new Date().toISOString();
        this.gameData.totalDurationMs = new Date(this.gameData.gameEndTime) - new Date(this.gameData.gameStartTime);
        this.addQuestionObject(this.add.rectangle(640, 360, 1000, 500, 16777215).setStrokeStyle(4, 0));
        const statusText = this.add.text(640, 270, 'Thank you for completing the Survival Task.\n\nPlease wait while we save your answers.', {
            fontSize: '30px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 850 },
            lineSpacing: 10
        }).setOrigin(0.5);
        this.addQuestionObject(statusText);
        let closeButtonShown = false;
        let closeButton = null;
        let closeText = null;
        const showCloseButton = () => {
            if (closeButtonShown) {
                closeButton.setVisible(true).setInteractive({useHandCursor: true});
                closeText.setVisible(true).setInteractive({useHandCursor: true});
                return;
            }
            closeButtonShown = true;
            closeButton = this.add.rectangle(640, 540, 360, 65, 0);
            closeButton.setInteractive({ useHandCursor: true });
            closeButton.setDepth(50);
            closeText = this.add.text(640, 540, 'Return to survey', {
                fontSize: '28px',
                color: '#ffffff'
            }).setOrigin(0.5);
            closeText.setInteractive({ useHandCursor: true });
            closeText.setDepth(51);
            this.addQuestionObject(closeButton);
            this.addQuestionObject(closeText);
            const closeGameTab = () => {
                if (this.gameData.saveStatus !== 'request_sent') {
                    statusText.setText('Please keep this task tab open.\nSwitch back to the survey and contact the researcher.\nYou can return here and select Try again.');
                    return;
                }
                window.close();
                this.addQuestionObject(this.add.text(640, 630, 'If this tab stays open, close it and return to the survey.', {
                    fontSize: '22px',
                    color: '#000000',
                    align: 'center',
                    wordWrap: { width: 850 }
                }).setOrigin(0.5));
            };
            closeButton.on('pointerdown', closeGameTab);
            closeText.on('pointerdown', closeGameTab);
        };
        this.gameData.submissionId = this.createSubmissionId();
        this.gameData.saveStatus = 'attempted';
        this.gameData.saveAcknowledged = false;
        this.gameData.saveConfirmationSource = null;
        this.gameData.sessionBackupKey = `survivalTaskBackup:${this.gameData.submissionId}`;
        this.gameData.sessionBackupStored = false;
        try {
            window.sessionStorage.setItem(this.gameData.sessionBackupKey, JSON.stringify(this.gameData));
            this.gameData.sessionBackupStored = true;
        } catch (error) {
            this.gameData.sessionBackupError = String(error);
        }
        this.notifyQualtricsComplete('attempted');
        const serializedPayload = JSON.stringify(this.gameData);
        if (this.gameData.sessionBackupStored) {
            try { window.sessionStorage.setItem(this.gameData.sessionBackupKey, serializedPayload); }
            catch (error) { console.warn('Could not refresh the session task backup:', error); }
        }
        let saving = false;
        let retryButton = null;
        let retryText = null;
        const runSave = () => {
            if (saving) return;
            saving = true;
            if (closeButtonShown) {
                closeButton.disableInteractive().setVisible(false);
                closeText.disableInteractive().setVisible(false);
            }
            if (retryButton) {
                retryButton.disableInteractive();
                retryText.disableInteractive();
                retryButton.setVisible(false);
                retryText.setVisible(false);
            }
            const retrying = this.gameData.saveStatus !== 'attempted';
            this.gameData.saveStatus = 'attempted';
            statusText.setText('Please wait while we save your answers.');
            if (retrying) this.notifyQualtricsComplete('attempted');
            this.saveGameDataToGoogleSheets(serializedPayload).then(source => {
                this.gameData.saveStatus = 'request_sent';
                this.gameData.saveAcknowledged = true;
                this.gameData.saveConfirmationSource = source;
                this.rememberConfirmedGameCompletion();
                delete this.gameData.saveError;
                if (this.gameData.sessionBackupStored) {
                    try {
                        window.sessionStorage.removeItem(this.gameData.sessionBackupKey);
                        this.gameData.sessionBackupStored = false;
                    } catch (error) {
                        console.warn('Could not remove the confirmed session backup:', error);
                    }
                }
                this.notifyQualtricsComplete('request_sent');
                statusText.setText('Your answers have been saved.\nPreparing to return to the survey.');
                this.waitForSurvivalBackupRelay().then(() => {
                    statusText.setText('Your answers have been saved.\nReturn to the survey to finish.');
                    showCloseButton();
                });
            }).catch(error => {
                if (error?.code === 'duplicate_response') {
                    // This run was not saved. Retract any provisional survey backup.
                    this.notifyQualtricsComplete('duplicate_response', error.scope);
                    statusText.setText('This task was already completed.\nPreparing to return to the survey.');
                    if (error.scope === 'participant') this.rememberPriorParticipantCompletion();
                    else this.rememberConfirmedGameCompletion();
                    this.waitForSurvivalBackupRelay().then(() => {
                        if (error.scope === 'participant') this.showPreviouslyCompletedParticipantScreen();
                        else this.showAlreadyCompletedScreen();
                    });
                    return;
                }
                this.gameData.saveStatus = 'request_failed';
                this.gameData.saveAcknowledged = false;
                this.gameData.saveError = String(error);
                this.notifyQualtricsComplete('request_failed');
                statusText.setText('We could not confirm that your answers were saved.\nPlease try again or notify the researcher.');
                if (!retryButton) {
                    retryButton = this.add.rectangle(640, 440, 300, 60, 0).setDepth(50);
                    retryText = this.add.text(640, 440, 'Try again', {
                        fontSize: '26px', color: '#ffffff'
                    }).setOrigin(0.5).setDepth(51);
                    this.addQuestionObject(retryButton);
                    this.addQuestionObject(retryText);
                    retryButton.on('pointerdown', runSave);
                    retryText.on('pointerdown', runSave);
                }
                retryButton.setVisible(true).setInteractive({useHandCursor: true});
                retryText.setVisible(true).setInteractive({useHandCursor: true});
                this.waitForSurvivalBackupRelay().then(() => {
                    if (this.gameData.saveStatus === 'request_failed') showCloseButton();
                });
                console.error('Survival task save could not be confirmed:', error);
            }).finally(() => { saving = false; });
        };
        runSave();
    }
    createAnswerButton(centerX, centerY, label, variableName, value = label) {
        this.recordDisplayedAnswer(variableName, value, label);
        const paddingX = 24;
        const paddingY = 14;
        const text = this.add.text(centerX, centerY, displayAnswerLabel(label), {
            fontSize: this.phonePortrait ? '32px' : '22px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: this.phonePortrait ? 570 : 1000 }
        }).setOrigin(0.5);
        const button = this.add.rectangle(centerX, centerY,
            this.phonePortrait ? 620 : text.width + paddingX * 2,
            this.phonePortrait ? Math.max(100, text.height + paddingY * 2) : text.height + paddingY * 2,
            14540253);
        button._portraitNativeSize = this.phonePortrait;
        const previousAnswer = variableName === 'manipulationCheckChoice'
            ? { yes: 'Yes', no: 'No', not_sure: 'Not sure' }[this.gameData[variableName]]
            : this.gameData[variableName];
        button.setStrokeStyle(previousAnswer === value ? 5 : 2, previousAnswer === value ? 0x0066cc : 0);
        button.setInteractive(new Phaser.Geom.Rectangle(0, 0, button.width, button.height), Phaser.Geom.Rectangle.Contains);
        button.setDepth(1);
        text.setDepth(2);
        this.addQuestionObject(button);
        this.addQuestionObject(text);
        if (!this.answerButtons[variableName]) {
            this.answerButtons[variableName] = [];
        }
        this.answerButtons[variableName].push(button);
        button.on('pointerdown', () => {
            this.answerButtons[variableName].forEach(choice => choice.disableInteractive());
            this.answerButtons[variableName].forEach(choice => {
                choice.setStrokeStyle(2, 0);
            });
            button.setStrokeStyle(5, 0x0066cc);
            this.gameData[variableName] = value;
            console.log('Saved answer:', variableName, value);
            if (variableName === 'equalDivisionOutcomeChoice') {
                this.gameData.equalDivisionOutcomePassed = label ===
                    (this.getFixedFoodCounts().total / 3 >= 8 ? '3 people' : '0 people');
                this.showRedistributionGroupInterestQuestion('equal');
            } else if (variableName === 'equalGroupInterestChoice') {
                this.showGroupDistributionPreferenceQuestion();
            } else if (variableName === 'partialGroupInterestChoice') {
                this.showPartialRedistributionPreferenceQuestion();
            } else if (variableName === 'groupDistributionPreference') {
                this.completeRedistributionBlock('equal');
            } else if (variableName === 'partialRedistributionPreference') {
                this.completeRedistributionBlock('partial');
            } else if (variableName === 'manipulationCheckChoice') {
                this.gameData.manipulationCheckChoice = { Yes: 'yes', No: 'no', 'Not sure': 'not_sure' }[label];
                this.gameData.manipulationCheckPassed = this.gameData.manipulationCheckChoice ===
                    (this.gameData.condition !== 'insufficiency' ? 'yes' : 'no');
                this.showFinalGameScreen();
            } else if (variableName === 'redistributionFeasibility') {
                this.showSocialContractQuestion();
            } else if (variableName === 'socialContractGuarantee') {
                this.showEconomicPrinciple();
            } else if (this.gameData.economicPrincipleOrder?.includes(variableName)) {
                this.showEconomicPrinciple(this.economicPrincipleIndex + 1);
            }
        });
    }
    getButtonStyle() {
        return {
            width: 220,
            height: 60,
            fontSize: '28px',
            fillColor: 0,
            textColor: '#ffffff'
        };
    }
    showNextTaskButtonAt(x, y, callback) {
        const buttonY = 685;
        const button = this.add.rectangle(x, buttonY, 160, 55, 0);
        button.setInteractive({ useHandCursor: true });
        button.setDepth(50);
        const text = this.add.text(x, buttonY, 'Next', {
            fontSize: '28px',
            color: '#ffffff'
        }).setOrigin(0.5);
        text.setInteractive({ useHandCursor: true });
        text.setDepth(51);
        this.addQuestionObject(button);
        this.addQuestionObject(text);
        const goNext = () => {
            callback();
        };
        button.on('pointerdown', goNext);
        text.on('pointerdown', goNext);
    }
    showNextTaskButton(callback) {
        const buttonY = 685;
        const button = this.add.rectangle(640, buttonY, 160, 55, 0);
        button.setInteractive({ useHandCursor: true });
        button.setDepth(50);
        const text = this.add.text(640, buttonY, 'Next', {
            fontSize: '28px',
            color: '#ffffff'
        }).setOrigin(0.5);
        text.setInteractive({ useHandCursor: true });
        text.setDepth(51);
        this.addQuestionObject(button);
        this.addQuestionObject(text);
        const goNext = () => {
            callback();
        };
        button.on('pointerdown', goNext);
        text.on('pointerdown', goNext);
    }
    createGameNextButton(x, y, label, callback) {
        const buttonY = 685;
        const button = this.add.rectangle(x, buttonY, 160, 55, 0);
        button.setInteractive({ useHandCursor: true });
        const text = this.add.text(x, buttonY, label, {
            fontSize: '28px',
            color: '#ffffff'
        }).setOrigin(0.5);
        button.setDepth(1);
        text.setDepth(2);
        this.addGameObject(button);
        this.addGameObject(text);
        button.on('pointerdown', callback);
        text.on('pointerdown', callback);
    }
    createNextButton(x, y, label, callback, width = 160) {
        const buttonY = y;
        const button = this.add.rectangle(x, buttonY, width, 55, 0);
        button.setInteractive({ useHandCursor: true });
        button.setDepth(1000);
        const text = this.add.text(x, buttonY, label, {
            fontSize: '26px',
            color: '#ffffff'
        }).setOrigin(0.5);
        text.setInteractive({ useHandCursor: true });
        text.setDepth(1001);
        this.currentNextButton = button;
        this.currentNextText = text;
        this.addQuestionObject(button);
        this.addQuestionObject(text);
        const goNext = () => {
            callback();
        };
        button.on('pointerdown', goNext);
        text.on('pointerdown', goNext);
    }
    portraitX(x) { return x * 9 / 16; }
    portraitY(y) { return y * 16 / 9; }
    layoutPortraitObject(object, gameObject = false) {
        if (!this.phonePortrait || !object || object._portraitLaidOut) return object;
        object._portraitLaidOut = true;
        if (object._portraitPositioned || typeof object.x !== 'number' || typeof object.y !== 'number') return object;
        const x = object.x, y = object.y;
        if (gameObject && this.activeTimingScreen === 'startFoodCollectionTask' && y < 650) {
            if (object.type === 'Text' && y < 130) {
                object.setPosition(40, 70);
                object.setWordWrapWidth(620);
            } else if (x > 900) {
                object.setPosition(360 + x - 1085, 850 + y - 285);
            } else {
                object.setPosition(150 + (x - 170) * .75, 520 + y - 360);
            }
        } else {
            object.setPosition(this.portraitX(x), this.portraitY(y));
            if (object.type === 'Text' && object.originX === 0 && x < 400 &&
                object.style?.wordWrapWidth > 500) object.x = 80;
            if (x === 115 && y === 45) object.setPosition(110, 55);
        }
        if (object.type === 'Text') {
            const wrap = object.style?.wordWrapWidth;
            if (wrap > 620) object.setWordWrapWidth(580);
            const font = Number.parseFloat(object.style?.fontSize);
            if (font > 0 && font < 32) object.setFontSize(32);
        } else if (object.type === 'Rectangle' && !object._portraitNativeSize) {
            if (object.width > 560) object.setScale(Math.min(1, 660 / object.width), 16 / 9);
            else if (object.input && object.height < 100) object.setScale(1, 100 / object.height);
        }
        return object;
    }
    addQuestionObject(object) {
        if (this.disableBackNavigation && object && !object._finalLayoutBase) {
            object._finalLayoutBase = {
                x: object.x, y: object.y, scaleX: object.scaleX, scaleY: object.scaleY,
                fontSize: object.style?.fontSize, wordWrapWidth: object.style?.wordWrapWidth
            };
        }
        this.layoutPortraitObject(object);
        this.questionObjects.push(object);
        return object;
    }
    addGameObject(object) {
        this.layoutPortraitObject(object, true);
        this.gameObjects.push(object);
        return object;
    }
    clearQuestionScreen() {
        this.clearInstructionReview();
        if (!this.questionObjects) {
            return;
        }
        this.questionObjects.forEach(object => {
            if (object && object.destroy) {
                object.destroy();
            }
        });
        this.questionObjects = [];
        this.answerButtons = [];
        this.currentNextButton = null;
        this.currentNextText = null;
        const interactiveBoards = new Set([
            'startFoodCollectionTask', 'showDistributionDisplay',
            'showEqualDivisionTask', 'showPartialRedistributionTask',
            'free_allocation'
        ]);
        if (!this.disableBackNavigation && !interactiveBoards.has(this.activeTimingScreen) &&
            this.navigationIndex > 0 &&
            this.navigationHistory.slice(0, this.navigationIndex).some(screen => screen.render)) {
            const backButton = this.add.rectangle(115, 45, 150, 48, 14540253)
                .setStrokeStyle(2, 0).setDepth(1000).setInteractive({ useHandCursor: true });
            const backText = this.add.text(115, 45, 'Back', {
                fontSize: '24px', color: '#000000'
            }).setOrigin(0.5).setDepth(1001).setInteractive({ useHandCursor: true });
            backButton.on('pointerdown', () => this.goBack());
            backText.on('pointerdown', () => this.goBack());
            this.addQuestionObject(backButton);
            this.addQuestionObject(backText);
        }
    }
    clearGameObjects() {
        if (!this.gameObjects) {
            return;
        }
        this.gameObjects.forEach(object => {
            if (object && object.destroy) {
                object.destroy();
            }
        });
        this.gameObjects = [];
    }

    showFoodPolicyTransition(title, detail, next, taskId = title, emphasis = null) {
        this.enterRecordedScreen('transition_' + taskId,
            () => this.showFoodPolicyTransition(title, detail, next, taskId, emphasis));
        this.clearQuestionScreen();
        this.clearGameObjects();
        this.addQuestionObject(this.add.rectangle(640, 360, 1120, 600, 16777215).setStrokeStyle(3, 0));
        this.addQuestionObject(this.add.text(640, 180, title, {fontSize: '32px', color: '#000000', align: 'center', wordWrap: {width: 980}}).setOrigin(0.5));
        if (emphasis) {
            const style = {fontSize: '27px', color: '#000000', align: 'center', wordWrap: {width: 960}};
            this.addQuestionObject(this.add.text(640, 280, emphasis.before, style).setOrigin(0.5));
            this.addQuestionObject(this.add.text(640, 350, emphasis.focus, {...style, fontStyle: 'bold'}).setOrigin(0.5));
            this.addQuestionObject(this.add.text(640, 420, emphasis.after, style).setOrigin(0.5));
        } else {
            this.addQuestionObject(this.add.text(640, 350, detail, {fontSize: '27px', color: '#000000', align: 'center', wordWrap: {width: 960}}).setOrigin(0.5));
        }
        this.createNextButton(640, 620, 'Continue', () => {
            next();
        });

        ;
    }
    storeFreeAllocation() {
        const f = this.getFixedFoodCounts();
        const initial = [f.personC, f.personB, f.personA];
        const values = ['Person C', 'Person B', 'Person A'].map(p => this.selfInterestCounts[p]);
        if (values.some(n => !Number.isInteger(n) || n < 0) || values.reduce((a,b) => a+b, 0) !== f.total) throw new Error('Invalid free allocation');
        this.gameData.freeAllocationFinal = {personC: values[0], personB: values[1], personA: values[2]};
        this.gameData.freeAllocationGini = this.calculateAllocationGini(values);
        this.gameData.freeAllocationSurvivors = values.filter(n => n >= 8).length;
        this.gameData.freeAllocationTotalMoved = values.reduce((sum,n,i) => sum + Math.abs(n-initial[i]),0)/2;
        this.gameData.freeAllocationDurationMs = Date.now() - this.allocationStartedAt;
    }
    showManipulationCheck() {
        this.enterRecordedScreen('showManipulationCheck');
        this.clearQuestionScreen();
        this.addQuestionObject(this.add.rectangle(640, this.phonePortrait ? 390 : 360, 1120, 600, 16777215).setStrokeStyle(3, 0));
        this.addQuestionObject(this.add.text(640, 200,
            'Was there enough food in total for all three people to have at least 8 pieces each?',
            {fontSize: '29px', color: '#000000', align: 'center', wordWrap: {width: 960}}
        ).setOrigin(0.5));
        let answers = ['Yes', 'No'];
        if (Phaser.Math.Between(0, 1) === 1) answers.reverse();
        answers.push('Not sure');
        answers = this.getStableAnswerOrder('manipulationCheckChoice', answers);
        answers.forEach((label, i) => this.createAnswerButton(640, 350 + i * 90, label, 'manipulationCheckChoice'));
    }
    showRedistributionFeasibility() {
        this.enterRecordedScreen('showRedistributionFeasibility');
        this.clearQuestionScreen();
        this.addQuestionObject(this.add.rectangle(640, this.phonePortrait ? 390 : 360, 1120, 600, 16777215).setStrokeStyle(3, 0));
        this.addQuestionObject(this.add.text(640, 200, 'If shared, is the food they collected enough for all three people to survive until tomorrow?', {fontSize: '29px', color: '#000000', align: 'center', wordWrap: {width: 960}}).setOrigin(0.5));
        let answers = ['Yes, there is enough food for all three people to survive.', 'No, there is not enough food for all three people to survive.'];
        if (Phaser.Math.Between(0, 1) === 1) answers.reverse();
        answers = this.getStableAnswerOrder('redistributionFeasibility', answers);
        answers.forEach((label,i) => this.createAnswerButton(640, 350+i*140, label, 'redistributionFeasibility', label.startsWith('Yes,') ? 'Yes' : 'No'));

        ;
    }

    addInstructionReview(text, x = 150, onReview = null) {
        this.reviewInstructionsText = text;
        const button = this.add.rectangle(x, 675, 250, 42, 0xffffff).setStrokeStyle(2, 0x263238).setDepth(2000).setInteractive({useHandCursor: true});
        const label = this.add.text(x, 675, 'Review instructions', {fontFamily: 'Arial', fontSize: '20px', color: '#263238'}).setOrigin(0.5).setDepth(2001);
        this.reviewInstructionsControls = [button, label];
        button.on('pointerdown', () => { if (onReview) onReview(); else this.openInstructionReview(); });
    }
    openInstructionReview() {
        if (this.instructionReviewOverlay) return;
        const disabled = [];
        const visit = object => {
            if (object.input && object.input.enabled) { disabled.push(object); object.input.enabled = false; }
            if (object.list) object.list.forEach(visit);
        };
        this.children.list.forEach(visit);
        const pausedTime = this.time.paused;
        this.time.paused = true;
        const tweens = this.tweens.getTweens().filter(tween => !tween.paused);
        tweens.forEach(tween => tween.pause());
        const objects = [];
        const add = object => { objects.push(object); return object; };
        const shade = add(this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.55).setDepth(10000).setInteractive());
        const stop = (...args) => { const event = args[args.length - 1]; if (event && event.stopPropagation) event.stopPropagation(); };
        ['pointerdown', 'pointerup', 'pointermove'].forEach(event => shade.on(event, stop));
        add(this.add.rectangle(640, 360, 1020, 500, 0xffffff).setStrokeStyle(3, 0x263238).setDepth(10001));
        add(this.add.text(640, 165, 'Review instructions', {fontFamily: 'Arial', fontSize: '30px', color: '#17212b'}).setOrigin(0.5).setDepth(10002));
        add(this.add.text(640, 340, this.reviewInstructionsText, {fontFamily: 'Arial', fontSize: '26px', color: '#17212b', align: 'center', wordWrap: {width: 890}, lineSpacing: 12}).setOrigin(0.5).setDepth(10002));
        const close = add(this.add.rectangle(640, 550, 260, 56, 0x17212b).setDepth(10003).setInteractive({useHandCursor: true}));
        add(this.add.text(640, 550, 'Return to task', {fontFamily: 'Arial', fontSize: '24px', color: '#ffffff'}).setOrigin(0.5).setDepth(10004));
        this.instructionReviewOverlay = {objects, disabled, pausedTime, tweens};
        close.on('pointerup', (...args) => { stop(...args); this.closeInstructionReview(); });
    }
    closeInstructionReview() {
        const overlay = this.instructionReviewOverlay;
        if (!overlay) return;
        this.instructionReviewOverlay = null;
        overlay.objects.forEach(object => object.destroy());
        overlay.disabled.forEach(object => { if (object.active && object.input) object.input.enabled = true; });
        this.time.paused = overlay.pausedTime;
        overlay.tweens.forEach(tween => { if (tween.parent) tween.resume(); });
    }
    clearInstructionReview() {
        this.closeInstructionReview();
        (this.reviewInstructionsControls || []).forEach(object => { if (object.active) object.destroy(); });
        this.reviewInstructionsControls = [];
    }
}
