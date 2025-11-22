-- Seed comprehensive transition library (50-100 transitions)
-- Categories: Breathing, Body Awareness, Visualization, Affirmations, Gratitude, Movement, Reflection

BEGIN;

-- ENTER TRANSITIONS (50 transitions)

-- Breathing Category (10 transitions)
INSERT INTO public.rituals (kind, title, instructions, duration_seconds, is_default, category, role_filter, tags) VALUES
('enter', '4-7-8 Breathing', 'Inhale for 4 counts, hold for 7, exhale for 8. Repeat 3 times. Feel your body preparing for care.', 60, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['breathing', 'calm', 'focus']),
('enter', 'Box Breathing for Focus', 'Inhale 4, hold 4, exhale 4, hold 4. Repeat 4 cycles. Set your intention: "I am present and ready to serve."', 90, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['breathing', 'focus', 'intention']),
('enter', 'Deep Belly Breath', 'Place hand on belly. Breathe deeply into your abdomen for 5 breaths. Feel grounded and centered.', 45, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['breathing', 'grounding', 'centering']),
('enter', 'Power Breath', 'Take 3 sharp inhales through nose, then one long exhale through mouth. Repeat 3 times. Feel energized and alert.', 30, true, 'Breathing', ARRAY['nurse'], ARRAY['breathing', 'energy', 'alertness']),
('enter', 'Calm Breath Countdown', 'Breathe in for 5, out for 5. Count down from 10 with each breath. By 1, you are ready.', 60, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['breathing', 'calm', 'countdown']),
('enter', 'Equal Breathing', 'Inhale 4 counts, exhale 4 counts. Keep equal rhythm. Repeat 8 times. Find your balance.', 60, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['breathing', 'balance', 'rhythm']),
('enter', 'Three-Part Breath', 'Breathe into belly, then chest, then shoulders. Exhale in reverse. 3 cycles. Feel your full capacity.', 75, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['breathing', 'full', 'capacity']),
('enter', 'Alternate Nostril Prep', 'Close right nostril, inhale left. Close left, exhale right. Reverse. 5 cycles. Balance your energy.', 60, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['breathing', 'balance', 'energy']),
('enter', 'Sigh Release', 'Take a deep breath, then release with an audible sigh. Repeat 3 times. Release tension, welcome readiness.', 30, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['breathing', 'release', 'tension']),
('enter', 'Ocean Breath', 'Breathe through nose with slight constriction in throat (Ujjayi). 10 breaths. Feel steady and strong.', 60, true, 'Breathing', ARRAY['nurse'], ARRAY['breathing', 'strength', 'steady']),

-- Body Awareness Category (10 transitions)
('enter', 'Posture Check-In', 'Stand tall, roll shoulders back, lift chest. Feel your body ready to move with purpose and care.', 30, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['posture', 'alignment', 'readiness']),
('enter', 'Grounding Feet', 'Feel your feet flat on floor. Press down through heels, lift through arches. Feel connected and stable.', 45, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['grounding', 'stability', 'connection']),
('enter', 'Shoulder Roll Release', 'Roll shoulders back 5 times, then forward 5 times. Drop tension. Feel open and ready.', 30, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['tension', 'shoulders', 'release']),
('enter', 'Neck and Spine Stretch', 'Gently turn head left, right, then tilt chin up. Feel your spine lengthen. You are aligned.', 45, true, 'Body Awareness', ARRAY['nurse'], ARRAY['stretch', 'spine', 'alignment']),
('enter', 'Hand Awareness', 'Rub hands together, feel warmth. Clasp hands, feel connection. Your hands are ready to heal.', 30, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['hands', 'touch', 'healing']),
('enter', 'Body Scan Entry', 'Scan from head to toe: notice tension, breathe into it, release. Feel your whole body ready.', 90, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['body scan', 'awareness', 'release']),
('enter', 'Root to Crown', 'Feel energy from feet up spine to crown. Visualize strength flowing through you. You are capable.', 60, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['energy', 'visualization', 'strength']),
('enter', 'Centered Stance', 'Feet hip-width apart, weight balanced. Sway gently side to side, find center. You are grounded.', 30, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['stance', 'balance', 'centered']),
('enter', 'Muscle Activation', 'Tense and release: shoulders, arms, legs. Feel your body awake and responsive.', 45, true, 'Body Awareness', ARRAY['nurse'], ARRAY['activation', 'muscles', 'awake']),
('enter', 'Presence Anchor', 'Feel your feet, notice your breath, feel your heartbeat. You are here, now, ready.', 45, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['presence', 'anchor', 'now']),

-- Visualization Category (8 transitions)
('enter', 'Light Visualization', 'Visualize white light entering crown, filling your body with calm strength. You are a vessel of care.', 75, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['light', 'visualization', 'strength']),
('enter', 'Shield of Compassion', 'Visualize a protective shield of compassion around you. You are safe to give care without depleting yourself.', 60, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['protection', 'compassion', 'boundaries']),
('enter', 'Mountain Stance', 'Visualize yourself as a mountain: strong, stable, unshakeable. Storms pass, you remain.', 60, true, 'Visualization', ARRAY['nurse'], ARRAY['mountain', 'strength', 'stability']),
('enter', 'River Flow', 'Visualize yourself as a river: adaptable, flowing around obstacles, always moving forward with purpose.', 75, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['flow', 'adaptability', 'purpose']),
('enter', 'Garden of Care', 'Visualize a garden you tend. Each patient interaction is a seed of care. You nurture growth.', 90, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['garden', 'care', 'growth']),
('enter', 'Energy Ball', 'Visualize gathering energy into a ball at your heart. Feel it grow warm and bright. You are ready to share this energy.', 60, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['energy', 'heart', 'sharing']),
('enter', 'Bridge Visualization', 'Visualize yourself as a bridge connecting patients to healing. You are steady, supportive, essential.', 75, true, 'Visualization', ARRAY['nurse'], ARRAY['bridge', 'connection', 'support']),
('enter', 'Lighthouse Beacon', 'Visualize yourself as a lighthouse: steady light guiding others through difficult times. You are a beacon of hope.', 90, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['lighthouse', 'guidance', 'hope']),

-- Affirmations Category (8 transitions)
('enter', 'I Am Ready', 'Repeat 3 times: "I am present. I am capable. I am ready to serve with compassion and skill."', 45, true, 'Affirmations', ARRAY['student', 'nurse'], ARRAY['affirmation', 'readiness', 'confidence']),
('enter', 'Nurse''s Mantra', 'Say: "I bring my full attention, my training, and my heart to this shift. I am enough."', 30, true, 'Affirmations', ARRAY['student', 'nurse'], ARRAY['mantra', 'enough', 'presence']),
('enter', 'Strength Affirmation', 'Repeat: "I am strong. I am skilled. I am here to make a difference." Feel it in your bones.', 45, true, 'Affirmations', ARRAY['nurse'], ARRAY['strength', 'skill', 'difference']),
('enter', 'Student Confidence', 'Say: "I am learning. I am growing. I am here to contribute with what I know."', 30, true, 'Affirmations', ARRAY['student'], ARRAY['learning', 'growth', 'contribution']),
('enter', 'Compassion Intention', 'Repeat: "I will meet each person with compassion. I will care for myself too."', 45, true, 'Affirmations', ARRAY['student', 'nurse'], ARRAY['compassion', 'self-care', 'intention']),
('enter', 'Professional Presence', 'Say: "I am a professional. I am prepared. I am here to serve." Feel your competence.', 30, true, 'Affirmations', ARRAY['nurse'], ARRAY['professional', 'prepared', 'competence']),
('enter', 'Growth Mindset', 'Repeat: "Every shift is a learning opportunity. I am open to growth and improvement."', 45, true, 'Affirmations', ARRAY['student'], ARRAY['growth', 'learning', 'openness']),
('enter', 'Team Affirmation', 'Say: "I am part of a team. We support each other. Together we provide excellent care."', 45, true, 'Affirmations', ARRAY['student', 'nurse'], ARRAY['team', 'support', 'collaboration']),

-- Movement Category (7 transitions)
('enter', 'Gentle Stretch', 'Reach arms overhead, side stretch, forward fold. 3 gentle movements. Wake up your body.', 60, true, 'Movement', ARRAY['student', 'nurse'], ARRAY['stretch', 'movement', 'wake']),
('enter', 'Desk Warrior', 'Stand, lunge right, lunge left, reach up. 2 rounds. Feel your body ready for action.', 45, true, 'Movement', ARRAY['nurse'], ARRAY['warrior', 'lunge', 'energy']),
('enter', 'Sun Salutation Mini', 'Reach up, fold forward, halfway lift, fold again. 3 rounds. Greet the day with movement.', 75, true, 'Movement', ARRAY['student', 'nurse'], ARRAY['sun salutation', 'greeting', 'flow']),
('enter', 'Hip Circles', 'Hands on hips, circle hips 5 times each direction. Release tension, feel mobile.', 30, true, 'Movement', ARRAY['nurse'], ARRAY['hips', 'mobility', 'release']),
('enter', 'Arm Swings', 'Swing arms forward and back, then side to side. 10 each. Feel energy flowing.', 30, true, 'Movement', ARRAY['student', 'nurse'], ARRAY['arms', 'swing', 'energy']),
('enter', 'Twist and Release', 'Gently twist torso left and right, 5 each side. Release tension, feel flexible.', 45, true, 'Movement', ARRAY['student', 'nurse'], ARRAY['twist', 'flexibility', 'release']),
('enter', 'Power Pose', 'Stand tall, hands on hips, chest out. Hold 30 seconds. Feel confident and strong.', 30, true, 'Movement', ARRAY['student', 'nurse'], ARRAY['power pose', 'confidence', 'strength']),

-- Intention Setting Category (7 transitions)
('enter', 'Shift Intention', 'Set one intention for this shift: "Today I will..." Write it mentally. Hold it close.', 60, true, 'Intention Setting', ARRAY['student', 'nurse'], ARRAY['intention', 'shift', 'purpose']),
('enter', 'Three Values', 'Name three values you bring today: compassion, skill, presence. Feel them in your heart.', 45, true, 'Intention Setting', ARRAY['student', 'nurse'], ARRAY['values', 'heart', 'purpose']),
('enter', 'Patient-Centered Focus', 'Set intention: "I will see each person, not just their condition. I will listen fully."', 60, true, 'Intention Setting', ARRAY['student', 'nurse'], ARRAY['patient-centered', 'listening', 'seeing']),
('enter', 'Self-Care Promise', 'Promise yourself: "I will take breaks. I will drink water. I will care for myself too."', 45, true, 'Intention Setting', ARRAY['student', 'nurse'], ARRAY['self-care', 'promise', 'boundaries']),
('enter', 'Learning Intention', 'Set intention: "I will learn one new thing today. I will ask questions. I will grow."', 45, true, 'Intention Setting', ARRAY['student'], ARRAY['learning', 'questions', 'growth']),
('enter', 'Team Connection', 'Intend: "I will communicate clearly. I will support my team. We are in this together."', 45, true, 'Intention Setting', ARRAY['student', 'nurse'], ARRAY['team', 'communication', 'support']),
('enter', 'Presence Pledge', 'Pledge: "I will be fully present with each interaction. I will give my full attention."', 60, true, 'Intention Setting', ARRAY['student', 'nurse'], ARRAY['presence', 'attention', 'pledge']),

-- EXIT TRANSITIONS (50 transitions)

-- Breathing Category (10 transitions)
('exit', '4-7-8 Release', 'Inhale 4, hold 7, exhale 8. Repeat 4 times. With each exhale, release the day.', 90, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['breathing', 'release', 'decompress']),
('exit', 'Sigh of Relief', 'Take a deep breath, release with a long, audible sigh. Repeat 5 times. Let it all go.', 60, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['sigh', 'relief', 'release']),
('exit', 'Box Breathing Decompress', 'Inhale 4, hold 4, exhale 4, hold 4. 6 cycles. Slow everything down.', 90, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['breathing', 'slow', 'calm']),
('exit', 'Ocean Breath Release', 'Breathe with ocean sound (Ujjayi). 10 breaths. Feel steady and calm.', 75, true, 'Breathing', ARRAY['nurse'], ARRAY['breathing', 'ocean', 'calm']),
('exit', 'Progressive Exhale', 'Inhale normally, exhale slowly - longer each time. 5 breaths. Feel tension leaving.', 60, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['progressive', 'exhale', 'tension']),
('exit', 'Alternate Nostril Balance', 'Alternate nostril breathing. 8 cycles. Balance your energy, find equilibrium.', 90, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['balance', 'equilibrium', 'calm']),
('exit', 'Three-Part Release', 'Breathe into shoulders, chest, belly. Exhale belly, chest, shoulders. Release it all.', 75, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['release', 'three-part', 'complete']),
('exit', 'Counting Breath Down', 'Breathe in, count down from 10 on exhale. By 1, you are home.', 90, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['counting', 'home', 'transition']),
('exit', 'Cooling Breath', 'Inhale through nose, exhale through pursed lips. 8 breaths. Cool and calm.', 60, true, 'Breathing', ARRAY['nurse'], ARRAY['cooling', 'calm', 'refresh']),
('exit', 'Complete Breath Release', 'Full inhale, hold 3, complete exhale. 5 times. Empty yourself of work.', 75, true, 'Breathing', ARRAY['student', 'nurse'], ARRAY['complete', 'empty', 'release']),

-- Body Awareness Category (10 transitions)
('exit', 'Shoulder Drop', 'Lift shoulders to ears, hold 3 seconds, drop. Repeat 5 times. Release all tension.', 45, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['shoulders', 'tension', 'release']),
('exit', 'Neck Release', 'Slowly turn head left, hold 5, center. Right, hold 5, center. Release neck tension.', 60, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['neck', 'release', 'tension']),
('exit', 'Forward Fold Release', 'Stand, fold forward, let head hang. Hold 30 seconds. Let gravity release your back.', 30, true, 'Body Awareness', ARRAY['nurse'], ARRAY['forward fold', 'back', 'release']),
('exit', 'Body Scan Exit', 'Scan from head to toe. Notice tension, breathe into it, release. Let your body relax.', 90, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['body scan', 'relax', 'release']),
('exit', 'Shake It Off', 'Shake hands, arms, legs. 30 seconds. Physically release the day.', 30, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['shake', 'physical', 'release']),
('exit', 'Progressive Relaxation', 'Tense feet, release. Tense legs, release. Continue up body. Feel complete relaxation.', 90, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['progressive', 'relaxation', 'tension']),
('exit', 'Gentle Twist Release', 'Sitting, twist gently left, hold 10, center. Right, hold 10. Release spinal tension.', 60, true, 'Body Awareness', ARRAY['nurse'], ARRAY['twist', 'spine', 'release']),
('exit', 'Jaw Release', 'Clench jaw, hold 3, release. Repeat 5 times. Release facial tension.', 30, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['jaw', 'face', 'tension']),
('exit', 'Feet Grounding', 'Press feet into floor, feel connection. Lift toes, spread, lower. Feel grounded at home.', 45, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['feet', 'grounding', 'home']),
('exit', 'Complete Body Release', 'Tense entire body, hold 5 seconds, release completely. Feel the contrast. You are off duty.', 45, true, 'Body Awareness', ARRAY['student', 'nurse'], ARRAY['complete', 'release', 'off duty']),

-- Gratitude Category (8 transitions)
('exit', 'Three Gratitudes', 'Name three things you''re grateful for from today. Feel the warmth of appreciation.', 60, true, 'Gratitude', ARRAY['student', 'nurse'], ARRAY['gratitude', 'appreciation', 'warmth']),
('exit', 'Patient Impact', 'Think of one way you made a difference today. Feel the value of your work.', 45, true, 'Gratitude', ARRAY['student', 'nurse'], ARRAY['impact', 'difference', 'value']),
('exit', 'Learning Gratitude', 'Name one thing you learned today. Appreciate your growth and curiosity.', 45, true, 'Gratitude', ARRAY['student'], ARRAY['learning', 'growth', 'curiosity']),
('exit', 'Team Appreciation', 'Think of one teammate who helped today. Send them gratitude. Feel connection.', 45, true, 'Gratitude', ARRAY['student', 'nurse'], ARRAY['team', 'appreciation', 'connection']),
('exit', 'Self-Appreciation', 'Acknowledge: "I did my best today. I showed up. I am enough." Feel self-compassion.', 60, true, 'Gratitude', ARRAY['student', 'nurse'], ARRAY['self', 'appreciation', 'enough']),
('exit', 'Skill Recognition', 'Name one skill you used well today. Appreciate your competence and growth.', 45, true, 'Gratitude', ARRAY['student', 'nurse'], ARRAY['skill', 'competence', 'growth']),
('exit', 'Moment of Grace', 'Recall one moment of grace or connection today. Hold it in your heart.', 60, true, 'Gratitude', ARRAY['student', 'nurse'], ARRAY['grace', 'connection', 'heart']),
('exit', 'Gratitude Letter', 'Mentally write a gratitude letter to yourself for today. Read it. Feel proud.', 90, true, 'Gratitude', ARRAY['student', 'nurse'], ARRAY['letter', 'pride', 'self']),

-- Reflection/Debriefing Category (8 transitions)
('exit', 'What Went Well', 'Reflect: What went well today? Name 3 things. End on a positive note.', 75, true, 'Reflection', ARRAY['student', 'nurse'], ARRAY['reflection', 'positive', 'well']),
('exit', 'Learning Debrief', 'What did I learn today? What would I do differently? Growth mindset reflection.', 90, true, 'Reflection', ARRAY['student'], ARRAY['learning', 'debrief', 'growth']),
('exit', 'Emotional Check-In', 'How am I feeling? Name the emotion. Acknowledge it. It''s okay to feel this.', 60, true, 'Reflection', ARRAY['student', 'nurse'], ARRAY['emotion', 'check-in', 'acknowledge']),
('exit', 'Boundary Reflection', 'Did I maintain my boundaries today? What do I need to adjust? Honor your needs.', 75, true, 'Reflection', ARRAY['student', 'nurse'], ARRAY['boundaries', 'needs', 'honor']),
('exit', 'Complete the Day', 'Mentally close the day: "Shift is done. Work stays at work. I am home now."', 45, true, 'Reflection', ARRAY['student', 'nurse'], ARRAY['complete', 'closure', 'home']),
('exit', 'Let Go List', 'Write mentally: What am I leaving behind? Read it, then release it. It''s not coming home.', 90, true, 'Reflection', ARRAY['student', 'nurse'], ARRAY['let go', 'release', 'leave']),
('exit', 'Tomorrow Prep', 'What do I need for tomorrow? Set one intention. Then let it go until tomorrow.', 60, true, 'Reflection', ARRAY['student', 'nurse'], ARRAY['prep', 'intention', 'let go']),
('exit', 'Full Day Review', 'Review the day: highs, lows, learnings. Then close the book. It''s done.', 90, true, 'Reflection', ARRAY['nurse'], ARRAY['review', 'close', 'done']),

-- Visualization Category (7 transitions)
('exit', 'Wash Away Visualization', 'Visualize washing your hands: see work stress flowing down the drain. You are clean, free.', 60, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['wash', 'clean', 'free']),
('exit', 'Shedding the Uniform', 'Visualize taking off your uniform. With it, leave behind work stress. You are now yourself.', 45, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['uniform', 'shed', 'yourself']),
('exit', 'Light Cord Cutting', 'Visualize cutting energetic cords to work. See them dissolve. You are free to be present at home.', 75, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['cords', 'free', 'present']),
('exit', 'Container Visualization', 'Visualize putting all work thoughts in a container. Close it, leave it at work. Empty your mind.', 90, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['container', 'thoughts', 'empty']),
('exit', 'Bridge Crossing', 'Visualize crossing a bridge from work to home. Leave work on one side, step into home life.', 75, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['bridge', 'crossing', 'transition']),
('exit', 'Sunset Release', 'Visualize a sunset. Watch work concerns fade with the light. Night brings rest.', 90, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['sunset', 'fade', 'rest']),
('exit', 'Bubble Protection', 'Visualize a protective bubble around you. Work stress bounces off. You are safe inside.', 60, true, 'Visualization', ARRAY['student', 'nurse'], ARRAY['bubble', 'protection', 'safe']),

-- Affirmations Category (7 transitions)
('exit', 'I Did Enough', 'Repeat: "I did my best today. I showed up. I am enough. It''s time to rest."', 45, true, 'Affirmations', ARRAY['student', 'nurse'], ARRAY['enough', 'rest', 'self-compassion']),
('exit', 'Work Stays at Work', 'Say: "Work stays at work. I am home now. I am present for my life."', 30, true, 'Affirmations', ARRAY['student', 'nurse'], ARRAY['boundaries', 'home', 'present']),
('exit', 'Self-Care Permission', 'Repeat: "I deserve rest. I deserve care. I am allowed to take care of myself."', 45, true, 'Affirmations', ARRAY['student', 'nurse'], ARRAY['permission', 'rest', 'self-care']),
('exit', 'Release Perfection', 'Say: "I don''t need to be perfect. I did my best. That is enough."', 30, true, 'Affirmations', ARRAY['student', 'nurse'], ARRAY['perfection', 'enough', 'release']),
('exit', 'Tomorrow is New', 'Repeat: "Today is done. Tomorrow is a new day. I release today completely."', 45, true, 'Affirmations', ARRAY['student', 'nurse'], ARRAY['tomorrow', 'new', 'release']),
('exit', 'I Am More Than Work', 'Say: "I am a nurse/student AND I am more. I have a full life. I honor all parts of me."', 60, true, 'Affirmations', ARRAY['student', 'nurse'], ARRAY['identity', 'whole', 'honor']),
('exit', 'Rest is Productive', 'Repeat: "Rest is productive. Recovery is essential. I am doing important work by resting."', 45, true, 'Affirmations', ARRAY['student', 'nurse'], ARRAY['rest', 'recovery', 'productive']);

COMMIT;

