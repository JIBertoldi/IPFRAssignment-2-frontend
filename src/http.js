export const API_URL = import.meta.env.VITE_API_BASE_URL;

export async function fetchAvailablePlaces() {
  const response = await fetch(`${API_URL}/places`);
  const resData = await response.json();

  if (!response.ok) {
    throw new Error('Failed to fetch places');
  }

  return resData.places;
}

export async function fetchUserPlaces(userId) {
  const response = await fetch(
    `${API_URL}/user-places/${encodeURIComponent(userId)}`
  );

  if (!response.ok) {
    throw new Error('Could not fetch user places.');
  }

  const data = await response.json();

  return data.places;
}

export async function updateUserPlaces(userId, places) {
  const response = await fetch(`${API_URL}/user-places/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    body: JSON.stringify({ places }),
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const resData = await response.json();

  if (!response.ok) {
    throw new Error('Failed to update user data.');
  }

  return resData.message;
}

export async function deleteUser(userId) {
  const response = await fetch(`${API_URL}/user/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete user.');
  }

  return true;
}