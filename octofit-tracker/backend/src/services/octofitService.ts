import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && mongoose.isValidObjectId(value);
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(_input: unknown) {
  const input = _input as { userId?: unknown; teamId?: unknown; type?: unknown; minutes?: unknown };
  if (!isObjectId(input?.userId) || !isObjectId(input?.teamId)) {
    throw httpError(400, 'A valid userId and teamId are required');
  }
  if (typeof input.type !== 'string' || !input.type.trim()) {
    throw httpError(400, 'Activity type is required');
  }
  if (typeof input.minutes !== 'number' || !Number.isFinite(input.minutes) || input.minutes < 1) {
    throw httpError(400, 'Minutes must be a positive number');
  }
  const [user, team] = await Promise.all([
    User.findById(input.userId).lean(),
    Team.findById(input.teamId).lean(),
  ]);
  if (!user || !team) throw httpError(404, 'User or team not found');

  const activity = await Activity.create({
    user: input.userId,
    team: input.teamId,
    type: input.type.trim(),
    minutes: input.minutes,
    points: input.minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  const input = _input as { name?: unknown; mascot?: unknown; members?: unknown };
  if (typeof input?.name !== 'string' || !input.name.trim()) {
    throw httpError(400, 'Team name is required');
  }
  if (typeof input.mascot !== 'string' || !input.mascot.trim()) {
    throw httpError(400, 'Team mascot is required');
  }
  const memberIds = Array.isArray(input.members) ? input.members : [];
  if (memberIds.some((memberId) => !isObjectId(memberId))) {
    throw httpError(400, 'Team members must contain valid user IDs');
  }
  if (memberIds.length > 0) {
    const memberCount = await User.countDocuments({ _id: { $in: memberIds } });
    if (memberCount !== memberIds.length) throw httpError(404, 'One or more team members were not found');
  }
  return (await Team.create({
    name: input.name.trim(),
    mascot: input.mascot.trim(),
    members: memberIds,
  })).toObject();
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    { $sort: { totalPoints: -1 } },
  ]);
  const teamIds = totals.map((entry) => entry._id);
  const teams = await Team.find({ _id: { $in: teamIds } }).lean();
  const teamNames = new Map(teams.map((team) => [team._id.toString(), team.name]));
  return totals
    .filter((entry) => teamNames.has(entry._id.toString()))
    .map((entry, index) => ({
      teamName: teamNames.get(entry._id.toString()),
      totalPoints: entry.totalPoints,
      rank: index + 1,
    }));
}

export async function suggestWorkouts(_userEmail: string) {
  const user = await User.findOne({ email: _userEmail.trim().toLowerCase() }).lean();
  if (!user) throw httpError(404, 'User not found');

  const recentActivities = await Activity.find({ user: user._id })
    .sort({ occurredAt: -1 })
    .limit(5)
    .lean();
  const recentType = recentActivities[0]?.type?.toLowerCase();
  const typeFocus: Record<string, string> = {
    run: 'endurance',
    walk: 'mobility',
    cycle: 'endurance',
    strength: 'strength',
  };
  const focus = typeFocus[recentType ?? ''] ?? user.fitnessGoal ?? 'endurance';
  let workouts = await Workout.find({ focus }).lean();
  if (workouts.length === 0) workouts = await Workout.find().lean();
  return workouts.map((workout) => ({
    ...workout,
    reason: recentType
      ? `Matches your recent ${recentType} activity and ${focus} goal`
      : `Matches your ${focus} fitness goal`,
  }));
}

export { User };
