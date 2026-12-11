/**
 * The shape of the actions the reducers handle. It is the one of Redux's
 * `AnyAction`, so the Volto app dispatches them to Redux, and the Aurora app
 * dispatches them to `useReducer`, without this package depending on either.
 */
export interface AnyAction {
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [extraProps: string]: any;
}
