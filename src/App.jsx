import { useRef, useState, useCallback, useEffect } from 'react';

import Places from './components/Places.jsx';
import Modal from './components/Modal.jsx';
import DeleteConfirmation from './components/DeleteConfirmation.jsx';
import logoImg from './assets/logo.png';
import AvailablePlaces from './components/AvailablePlaces.jsx';
import { fetchUserPlaces, updateUserPlaces } from './http.js';
import Error from './components/Error.jsx';
import { sortPlacesByDistance } from './loc.js';

import Users from './components/Users.jsx';

function App() {
  const selectedPlace = useRef();
  const [selectedUser, setSelectedUser] = useState(null);

  const [userPlaces, setUserPlaces] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState();

  const [errorUpdatingPlaces, setErrorUpdatingPlaces] = useState();

  const [modalIsOpen, setModalIsOpen] = useState(false);

  useEffect(() => {
    if (!selectedUser) {
      setUserPlaces([]);
      return;
    }

    let isCancelled = false;

    async function fetchPlaces() {
      setIsFetching(true);
      setError(null);

      try {
        const places = await fetchUserPlaces(selectedUser.id);

        if (isCancelled) return;

        if (!navigator.geolocation) {
          setUserPlaces(places);
          setIsFetching(false);
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => {
            if (isCancelled) return;

            const sortedPlaces = sortPlacesByDistance(
              places,
              position.coords.latitude,
              position.coords.longitude
            );

            setUserPlaces(sortedPlaces);
            setIsFetching(false);
          },
          () => {
            if (isCancelled) return;

            setUserPlaces(places);
            setIsFetching(false);
          }
        );
      } catch (error) {
        if (!isCancelled) {
          setError({
            message: error.message || 'Failed to fetch user places.'
          });
          setIsFetching(false);
        }
      }
    }

    fetchPlaces();

    return () => {
      isCancelled = true;
    };
  }, [selectedUser?.id]);

  function handleStartRemovePlace(place) {
    setModalIsOpen(true);
    selectedPlace.current = place;
  }

  function handleStopRemovePlace() {
    setModalIsOpen(false);
  }

  async function handleSelectPlace(selectedPlace) {
    if (!selectedUser) return;

    if (userPlaces.some((place) => place.id === selectedPlace.id)) {
      return;
    }

    let updatedPlaces = [selectedPlace, ...userPlaces];

    if (navigator.geolocation) {
      const position = await new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(resolve, resolve);
      });

      if (position.coords) {
        updatedPlaces = sortPlacesByDistance(
          updatedPlaces,
          position.coords.latitude,
          position.coords.longitude
        );
      }
    }

    setUserPlaces(updatedPlaces);

    try {
      await updateUserPlaces(selectedUser.id, updatedPlaces);
    } catch (error) {
      setUserPlaces(userPlaces);
      setErrorUpdatingPlaces({
        message: error.message || 'Failed to update places.',
      });
    }
  }

  const handleRemovePlace = useCallback(
    async function handleRemovePlace() {
      setUserPlaces((prevPickedPlaces) =>
        prevPickedPlaces.filter(
          (place) => place.id !== selectedPlace.current.id
        )
      );

      try {
        await updateUserPlaces(
          selectedUser.id,
          userPlaces.filter((place) => place.id !== selectedPlace.current.id)
        );
      } catch (error) {
        setUserPlaces(userPlaces);
        setErrorUpdatingPlaces({
          message: error.message || 'Failed to delete place.',
        });
      }

      setModalIsOpen(false);
    },
    [userPlaces]
  );

  function handleError() {
    setErrorUpdatingPlaces(null);
  }

  return (
    <>
      <Modal open={errorUpdatingPlaces} onClose={handleError}>
        {errorUpdatingPlaces && (
          <Error
            title="An error occurred!"
            message={errorUpdatingPlaces.message}
            onConfirm={handleError}
          />
        )}
      </Modal>

      <Modal open={modalIsOpen} onClose={handleStopRemovePlace}>
        <DeleteConfirmation
          onCancel={handleStopRemovePlace}
          onConfirm={handleRemovePlace}
        />
      </Modal>
      <Users onUserChange={setSelectedUser} />
      <header>
        <img src={logoImg} alt="Stylized globe" />
        <h1>PlacePicker</h1>
        <p>
          Create your personal collection of places you would like to visit or
          you have visited.
        </p>
      </header>
      <main>
        {!selectedUser && (
          <p>Select a user to see their personal places.</p>
        )}

        {selectedUser && error && (
          <Error title="An error occurred!" message={error.message} />
        )}

        {selectedUser && !error && (
          <Places
            title={`Places selected by ${selectedUser.name}`}
            fallbackText="Select the places you would like to visit below."
            isLoading={isFetching}
            loadingText="Fetching your places..."
            places={userPlaces}
            onSelectPlace={handleStartRemovePlace}
          />
        )}

        <AvailablePlaces onSelectPlace={handleSelectPlace} />
      </main>
    </>
  );
}

export default App;
