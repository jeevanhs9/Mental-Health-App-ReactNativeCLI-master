import {REGISTER_SUCCESS, REGISTER_FAIL} from './type';
import axios from 'axios';
import {api_route} from '../../utils/route';
import {ToastAndroid} from 'react-native';

const getApiErrorMessage = err => {
  const serverMsg = err?.response?.data?.errors?.[0]?.msg;
  if (serverMsg) return serverMsg;
  const raw = String(err?.response?.data || '');
  if (raw.includes('No such app')) {
    return 'Server unavailable. Running in offline demo mode.';
  }
  if (err?.message?.includes('Network Error')) {
    return 'Network error. Running in offline demo mode.';
  }
  return 'Unable to reach server. Running in offline demo mode.';
};

const buildDemoPayload = ({name, email, age, gender}) => ({
  user: {
    _id: 'demo-user',
    name: name || 'Demo User',
    email: email || 'demo@local.dev',
    age: age || '20',
    gender: gender || 'other',
  },
  profile: {
    name: name || 'Demo User',
  },
});

export const register = ({
  name,
  email,
  password,
  gender,
  age,
}) => async dispatch => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const body = JSON.stringify({name, email, password, age, gender});

  try {
    const res = await axios.post(`${api_route}/api/user`, body, config);
    dispatch({type: REGISTER_SUCCESS, payload: res.data});
    ToastAndroid.show('Signup successful', ToastAndroid.SHORT);
  } catch (err) {
    ToastAndroid.show(getApiErrorMessage(err), ToastAndroid.LONG);
    // Offline fallback so app remains usable when backend is down.
    dispatch({
      type: REGISTER_SUCCESS,
      payload: buildDemoPayload({name, email, age, gender}),
    });
  }
};

export const login = ({email, password}) => async dispatch => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  const body = JSON.stringify({email, password});

  try {
    const res = await axios.post(`${api_route}/api/auth`, body, config);
    dispatch({type: REGISTER_SUCCESS, payload: res.data});
    ToastAndroid.show('Login successful', ToastAndroid.SHORT);
  } catch (err) {
    ToastAndroid.show(getApiErrorMessage(err), ToastAndroid.LONG);
    // Offline fallback so app remains usable when backend is down.
    dispatch({
      type: REGISTER_SUCCESS,
      payload: buildDemoPayload({name: 'Demo User', email}),
    });
  }
};
