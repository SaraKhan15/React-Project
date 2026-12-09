import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export interface User {
  id: number;
  name: string;
  email: string;
  company: {
    name: string;
  };
  address: {
    city: string;
  };
}

export type UsersStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface UsersState {
  users: User[];
  status: UsersStatus;
  error: string | null;
  selectedUserId: number | null;
}

const initialState: UsersState = {
  users: [],
  status: 'idle',
  error: null,
  selectedUserId: null,
};

export const fetchUsers = createAsyncThunk<User[], void, { rejectValue: string }>(
  'users/fetchUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/users');

      if (!response.ok) {
        return rejectWithValue(`Request failed (${response.status})`);
      }

      const data: User[] = await response.json();
      return data;
    } catch {
      return rejectWithValue('Could not load users. Check your connection and try again.');
    }
  },
);

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    selectUser(state, action: { payload: number }) {
      state.selectedUserId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'An unexpected error occurred.';
      });
  },
});

export const { selectUser } = usersSlice.actions;
export default usersSlice.reducer;